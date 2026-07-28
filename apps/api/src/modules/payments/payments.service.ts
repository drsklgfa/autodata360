import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PaymentStatus, OrderStatus, Prisma } from '@prisma/client';
import { isPaidGatewayStatus } from '@autodata/shared';
import { PrismaService } from '../../infrastructure/prisma.module';
import { ReportQueueService } from '../../infrastructure/queue.module';
import { hashJson } from '../../common/security';
import { AsaasGateway } from './asaas.gateway';
import { MockGateway } from './mock.gateway';
import type { PaymentGateway } from './gateway';

function minimizeWebhookPayload(payload: any) {
  return {
    id: payload?.id ?? payload?.eventId,
    event: payload?.event ?? payload?.type,
    payment: payload?.payment ? {
      id: payload.payment.id,
      status: payload.payment.status,
      value: payload.payment.value,
      externalReference: payload.payment.externalReference,
    } : undefined,
    data: payload?.data ? { id: payload.data.id, status: payload.data.status } : undefined,
  };
}

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService, private readonly queue: ReportQueueService) {}
  private gateway(): PaymentGateway { return process.env.PAYMENT_PROVIDER === 'asaas' ? new AsaasGateway() : new MockGateway(); }

  async createForOrder(order: { id: string; publicId: string; totalCents: number; product: { name: string }; user: { name: string; email: string; phone: string | null } }, cpfCnpj?: string) {
    const gateway = this.gateway();
    const charge = await gateway.createPix({ amountCents: order.totalCents, externalReference: order.publicId, description: `${order.product.name} - ${order.publicId}`, customer: { name: order.user.name, email: order.user.email, phone: order.user.phone, cpfCnpj } });
    return this.prisma.payment.create({ data: { orderId: order.id, provider: process.env.PAYMENT_PROVIDER ?? 'mock', externalId: charge.externalId, externalReference: order.publicId, amountCents: order.totalCents, status: PaymentStatus.PENDING, qrCodeBase64: charge.qrCodeBase64, pixCopyPaste: charge.copyPaste, expiresAt: charge.expiresAt, rawStatus: charge.status } });
  }


  async refundOrder(publicId: string, reason: string, actorUserId: string) {
    const order = await this.prisma.order.findUnique({ where: { publicId }, include: { payment: true } });
    if (!order?.payment?.externalId) throw new BadRequestException('Pedido ou cobrança não localizado.');
    if (order.payment.status !== PaymentStatus.PAID) throw new BadRequestException('Somente pagamentos confirmados podem ser estornados.');
    if (order.status === OrderStatus.QUEUED || order.status === OrderStatus.PROCESSING) {
      throw new BadRequestException('Aguarde o processamento terminar antes de solicitar o estorno.');
    }
    const result = await this.gateway().refundPayment(order.payment.externalId, order.payment.amountCents, reason);
    await this.prisma.$transaction([
      this.prisma.payment.update({ where: { id: order.payment.id }, data: { status: PaymentStatus.REFUNDED, rawStatus: 'REFUNDED' } }),
      this.prisma.order.update({ where: { id: order.id }, data: { status: OrderStatus.REFUNDED } }),
      this.prisma.auditLog.create({ data: { actorUserId, action: 'ORDER_REFUNDED', entityType: 'Order', entityId: order.id, metadataJson: { reason, amountCents: order.payment.amountCents } } }),
    ]);
    return { ok: true, orderId: publicId, status: 'REFUNDED', gatewayResult: result };
  }

  async handleWebhook(headers: Record<string, string | string[] | undefined>, payload: any) {
    const gateway = this.gateway();
    if (!gateway.validateWebhook(headers)) throw new UnauthorizedException('Webhook não autenticado.');
    const externalEventId = String(payload.id ?? payload.eventId ?? hashJson(payload));
    const externalPaymentId = String(payload.payment?.id ?? payload.data?.id ?? payload.paymentId ?? '');
    if (!externalPaymentId) throw new BadRequestException('Identificador de pagamento ausente.');
    const payment = await this.prisma.payment.findFirst({ where: { externalId: externalPaymentId }, include: { order: true } });
    if (!payment) throw new BadRequestException('Pagamento não localizado.');

    try {
      await this.prisma.paymentEvent.create({ data: { paymentId: payment.id, provider: payment.provider, externalEventId, eventType: String(payload.event ?? payload.type ?? 'unknown'), payloadHash: hashJson(payload), payloadJson: minimizeWebhookPayload(payload), processingStatus: 'RECEIVED' } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { ok: true, duplicate: true };
      throw error;
    }

    try {
      const verified = await gateway.getPayment(externalPaymentId);
      const amountMatches = verified.amountCents === payment.amountCents || process.env.PAYMENT_PROVIDER === 'mock';
      const referenceMatches = verified.externalReference === payment.externalReference || process.env.PAYMENT_PROVIDER === 'mock';
      if (!isPaidGatewayStatus(verified.status) || !amountMatches || !referenceMatches) {
        await this.prisma.paymentEvent.update({ where: { provider_externalEventId: { provider: payment.provider, externalEventId } }, data: { processingStatus: 'IGNORED', processedAt: new Date(), errorMessage: !amountMatches ? 'Valor divergente.' : !referenceMatches ? 'Referência divergente.' : `Status ${verified.status}` } });
        return { ok: true, paid: false };
      }

      const updated = await this.prisma.$transaction(async (tx) => {
        const current = await tx.payment.findUniqueOrThrow({ where: { id: payment.id } });
        if (current.status === PaymentStatus.PAID) return false;
        await tx.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.PAID, rawStatus: verified.status, confirmedAt: new Date() } });
        await tx.order.update({ where: { id: payment.orderId }, data: { status: OrderStatus.PAID } });
        await tx.paymentEvent.update({ where: { provider_externalEventId: { provider: payment.provider, externalEventId } }, data: { processingStatus: 'PROCESSED', processedAt: new Date() } });
        return true;
      });
      if (updated) {
        await this.queue.enqueue(payment.orderId);
        await this.prisma.order.update({ where: { id: payment.orderId }, data: { status: OrderStatus.QUEUED } });
      }
      return { ok: true, paid: true, queued: updated };
    } catch (error) {
      await this.prisma.paymentEvent.update({ where: { provider_externalEventId: { provider: payment.provider, externalEventId } }, data: { processingStatus: 'FAILED', processedAt: new Date(), errorMessage: error instanceof Error ? error.message : 'Erro desconhecido' } });
      throw error;
    }
  }
}
