import { BadRequestException, Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma.module';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { PaymentService } from '../payments/payments.service';
import { ReportQueueService } from '../../infrastructure/queue.module';
import { z } from 'zod';
import { parseOrThrow } from '../../common/zod';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly prisma: PrismaService, private readonly payments: PaymentService, private readonly queue: ReportQueueService) {}

  @Post('orders/:publicId/reprocess')
  async reprocess(@Param('publicId') publicId: string, @CurrentUser() actor: AuthUser) {
    const order = await this.prisma.order.findUnique({ where: { publicId }, include: { payment: true } });
    if (!order?.payment || order.payment.status !== 'PAID') throw new BadRequestException('O pedido precisa estar pago para reprocessar.');
    await this.prisma.$transaction([
      this.prisma.order.update({ where: { id: order.id }, data: { status: 'QUEUED' } }),
      this.prisma.report.updateMany({ where: { orderId: order.id }, data: { status: 'PENDING' } }),
      this.prisma.auditLog.create({ data: { actorUserId: actor.id, action: 'ORDER_REPROCESS_REQUESTED', entityType: 'Order', entityId: order.id } }),
    ]);
    await this.queue.enqueue(order.id, true);
    return { ok: true, orderId: publicId, status: 'QUEUED' };
  }

  @Post('orders/:publicId/refund')
  refund(@Param('publicId') publicId: string, @Body() body: unknown, @CurrentUser() actor: AuthUser) {
    const { reason } = parseOrThrow(z.object({ reason: z.string().min(5).max(300) }), body);
    return this.payments.refundOrder(publicId, reason, actor.id);
  }

  @Get('overview')
  async overview() {
    const [users, orders, paid, ready, revenue, apiCost, recentOrders] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.order.count(),
      this.prisma.payment.count({ where: { status: 'PAID' } }),
      this.prisma.report.count({ where: { status: 'READY' } }),
      this.prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amountCents: true } }),
      this.prisma.apiLog.aggregate({ _sum: { costCents: true } }),
      this.prisma.order.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { product: true, vehicle: true, payment: true, report: true } }),
    ]);
    const revenueCents = revenue._sum.amountCents ?? 0;
    const providerCostCents = apiCost._sum.costCents ?? 0;
    return { metrics: { users, orders, paid, ready, revenueCents, providerCostCents, estimatedGrossMarginCents: revenueCents - providerCostCents }, recentOrders: recentOrders.map((o) => ({ id: o.publicId, plate: o.vehicle.licensePlate, product: o.product.code, status: o.status, payment: o.payment?.status, report: o.report?.status, amountCents: o.totalCents, createdAt: o.createdAt })) };
  }
}
