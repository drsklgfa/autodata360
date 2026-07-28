import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Prisma, ProductCode } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { guestOrderSchema, type GuestOrderInput } from '@autodata/shared';
import { PrismaService } from '../../infrastructure/prisma.module';
import { decryptText, encryptText, hashJson, hashToken, randomToken, safeHashEquals } from '../../common/security';
import { parseOrThrow } from '../../common/zod';
import { PaymentService } from '../payments/payments.service';
import { ReportQueueService } from '../../infrastructure/queue.module';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService, private readonly payments: PaymentService, private readonly queue: ReportQueueService) {}

  async createGuest(input: unknown) {
    const data = parseOrThrow(guestOrderSchema, input) as GuestOrderInput;
    const requestHash = hashJson(data);
    const existing = await this.prisma.idempotencyKey.findUnique({ where: { key: data.idempotencyKey } });
    if (existing) {
      if (existing.requestHash !== requestHash) throw new BadRequestException('Chave de idempotência reutilizada com dados diferentes.');
      if (!existing.responseJson || typeof existing.responseJson !== 'object' || Array.isArray(existing.responseJson)) {
        throw new ConflictException('Este pedido ainda está sendo processado.');
      }
      const stored = existing.responseJson as Record<string, unknown>;
      const encryptedAccessToken = stored.encryptedAccessToken;
      if (typeof encryptedAccessToken !== 'string') throw new ConflictException('Resposta idempotente indisponível.');
      const { encryptedAccessToken: _secret, ...safeResponse } = stored;
      return { ...safeResponse, accessToken: decryptText(encryptedAccessToken) };
    }

    const rawAccessToken = randomToken();
    const publicId = `ord_${randomUUID().replaceAll('-', '')}`;
    let order: Prisma.OrderGetPayload<{ include: { product: true; user: true; vehicle: true } }>;
    try {
      order = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email: data.customer.email.toLowerCase() },
        update: { name: data.customer.name, phone: data.customer.phone },
        create: { name: data.customer.name, email: data.customer.email.toLowerCase(), phone: data.customer.phone },
      });
      const product = await tx.product.findUnique({ where: { code: data.productCode as ProductCode } });
      if (!product?.enabled) throw new BadRequestException('Produto indisponível.');
      const vehicle = await tx.vehicle.upsert({ where: { licensePlate: data.plate }, update: {}, create: { licensePlate: data.plate } });
      const createdOrder = await tx.order.create({
        data: { publicId, accessTokenHash: hashToken(rawAccessToken), userId: user.id, vehicleId: vehicle.id, productId: product.id, totalCents: product.priceCents, status: 'AWAITING_PAYMENT', consentVersion: 'terms-1.0.0', consentAcceptedAt: new Date() },
        include: { product: true, user: true, vehicle: true },
      });
      await tx.idempotencyKey.create({ data: { key: data.idempotencyKey, orderId: createdOrder.id, requestHash, expiresAt: new Date(Date.now() + 86400000) } });
        return createdOrder;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const duplicate = await this.prisma.idempotencyKey.findUnique({ where: { key: data.idempotencyKey } });
        if (!duplicate) throw error;
        if (duplicate.requestHash !== requestHash) throw new BadRequestException('Chave de idempotência reutilizada com dados diferentes.');
        throw new ConflictException('Este pedido já está sendo processado.');
      }
      throw error;
    }

    try {
      const payment = await this.payments.createForOrder(order, data.customer.cpfCnpj);
      const response = { orderId: order.publicId, accessToken: rawAccessToken, status: order.status, amountCents: order.totalCents, plate: order.vehicle.licensePlate, product: { code: order.product.code, name: order.product.name }, payment: { provider: payment.provider, qrCodeBase64: payment.qrCodeBase64, pixCopyPaste: payment.pixCopyPaste, expiresAt: payment.expiresAt?.toISOString() } };
      const { accessToken: _accessToken, ...publicResponse } = response;
      await this.prisma.idempotencyKey.update({ where: { key: data.idempotencyKey }, data: { responseJson: { ...publicResponse, encryptedAccessToken: encryptText(rawAccessToken) } as Prisma.InputJsonValue } });
      return response;
    } catch (error) {
      await this.prisma.$transaction([
        this.prisma.order.update({ where: { id: order.id }, data: { status: 'FAILED' } }),
        this.prisma.idempotencyKey.deleteMany({ where: { key: data.idempotencyKey } }),
      ]);
      throw error;
    }
  }



  async listForUser(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { vehicle: true, product: true, payment: true, report: true },
    });
    return orders.map((order) => ({
      orderId: order.publicId,
      plate: order.vehicle.licensePlate,
      product: { code: order.product.code, name: order.product.name },
      amountCents: order.totalCents,
      status: order.status,
      paymentStatus: order.payment?.status,
      report: order.report ? { id: order.report.publicId, status: order.report.status, autoscoreScore: order.report.autoscoreScore, pdfAvailable: Boolean(order.report.pdfObjectKey) } : null,
      createdAt: order.createdAt,
    }));
  }

  async confirmDemo(publicId: string, token: string | undefined) {
    if (process.env.PAYMENT_PROVIDER !== 'mock') throw new BadRequestException('Simulação disponível somente no modo mock.');
    if (!token) throw new UnauthorizedException('Token do pedido ausente.');
    const order = await this.prisma.order.findUnique({ where: { publicId }, include: { payment: true } });
    if (!order?.payment) throw new NotFoundException('Pedido ou pagamento não localizado.');
    if (!safeHashEquals(order.accessTokenHash, token)) throw new UnauthorizedException('Token do pedido inválido.');
    if (order.payment.status !== 'PAID') {
      await this.prisma.$transaction([
        this.prisma.payment.update({ where: { id: order.payment.id }, data: { status: 'PAID', rawStatus: 'MOCK_CONFIRMED', confirmedAt: new Date() } }),
        this.prisma.order.update({ where: { id: order.id }, data: { status: 'QUEUED' } }),
      ]);
      await this.queue.enqueue(order.id);
    }
    return { ok: true, status: 'QUEUED' };
  }

  async status(publicId: string, token: string | undefined) {
    if (!token) throw new UnauthorizedException('Token do pedido ausente.');
    const order = await this.prisma.order.findUnique({ where: { publicId }, include: { vehicle: true, product: true, payment: true, report: { include: { sources: true } } } });
    if (!order) throw new NotFoundException('Pedido não localizado.');
    if (!safeHashEquals(order.accessTokenHash, token)) throw new UnauthorizedException('Token do pedido inválido.');
    return {
      orderId: order.publicId,
      orderStatus: order.status,
      plate: order.vehicle.licensePlate,
      product: { code: order.product.code, name: order.product.name },
      payment: order.payment ? { status: order.payment.status, amountCents: order.payment.amountCents, qrCodeBase64: order.payment.qrCodeBase64, pixCopyPaste: order.payment.pixCopyPaste, expiresAt: order.payment.expiresAt } : null,
      report: order.report ? { id: order.report.publicId, status: order.report.status, autoscoreScore: order.report.autoscoreScore, reportJson: order.report.reportJson, generatedAt: order.report.generatedAt, pdfAvailable: Boolean(order.report.pdfObjectKey), sources: order.report.sources.map((s) => ({ provider: s.providerName, status: s.status, confidence: s.confidence })) } : null,
    };
  }
}
