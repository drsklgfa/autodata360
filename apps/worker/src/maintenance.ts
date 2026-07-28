import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
let running = false;

export async function runMaintenance() {
  if (running) return;
  running = true;
  try {
    const now = new Date();
    const expiredPayments = await prisma.payment.findMany({
      where: { status: 'PENDING', expiresAt: { lt: now } },
      select: { id: true, orderId: true },
      take: 500,
    });
    for (const payment of expiredPayments) {
      await prisma.$transaction([
        prisma.payment.updateMany({ where: { id: payment.id, status: 'PENDING' }, data: { status: 'EXPIRED', rawStatus: 'EXPIRED_BY_MAINTENANCE' } }),
        prisma.order.updateMany({ where: { id: payment.orderId, status: 'AWAITING_PAYMENT' }, data: { status: 'EXPIRED' } }),
      ]);
    }

    const eventRetentionDays = Number(process.env.PAYMENT_EVENT_RETENTION_DAYS ?? 180);
    const eventCutoff = new Date(Date.now() - eventRetentionDays * 86400000);
    const [refreshTokens, idempotencyKeys, paymentEvents] = await Promise.all([
      prisma.refreshToken.deleteMany({ where: { OR: [{ expiresAt: { lt: now } }, { revokedAt: { not: null, lt: new Date(Date.now() - 30 * 86400000) } }] } }),
      prisma.idempotencyKey.deleteMany({ where: { expiresAt: { lt: now } } }),
      prisma.paymentEvent.deleteMany({ where: { receivedAt: { lt: eventCutoff } } }),
    ]);
    console.log(JSON.stringify({ level: 'info', message: 'maintenance_completed', expiredPayments: expiredPayments.length, refreshTokens: refreshTokens.count, idempotencyKeys: idempotencyKeys.count, paymentEvents: paymentEvents.count }));
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', message: 'maintenance_failed', error: error instanceof Error ? error.message : 'unknown' }));
  } finally {
    running = false;
  }
}

export function startMaintenance() {
  void runMaintenance();
  const interval = setInterval(() => void runMaintenance(), Number(process.env.MAINTENANCE_INTERVAL_MINUTES ?? 60) * 60000);
  interval.unref();
}
