import { randomUUID } from 'node:crypto';
import { PrismaClient, OrderStatus, PaymentStatus, ProviderCallStatus, ReportStatus } from '@prisma/client';
import { calculateAutoScore, calculateDebtRatio, sanitizePersonalData, type VehicleData } from '@autodata/shared';
import { createProviders } from './providers/factory';
import { selectProvidersWithinBudget } from './providers/budget';
import { renderReportPdf } from './report-pdf';
import { uploadPdf } from './storage';
import { notifyWhatsApp } from './whatsapp';

const prisma = new PrismaClient();

export async function processReport(orderId: string) {
  const correlationId = randomUUID();
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true, vehicle: true, product: true, user: true } });
  if (!order) throw new Error('Pedido não encontrado.');
  if (order.payment?.status !== PaymentStatus.PAID) throw new Error('PAYMENT_GATE_BLOCKED: relatório não pode ser processado antes do pagamento confirmado.');

  const report = await prisma.report.upsert({
    where: { orderId },
    update: { status: ReportStatus.PROCESSING },
    create: { publicId: `rep_${randomUUID().replaceAll('-', '')}`, orderId, vehicleId: order.vehicleId, status: ReportStatus.PROCESSING },
  });
  await prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.PROCESSING } });

  try {
    const strategy = Array.isArray(order.product.providerStrategyJson) ? order.product.providerStrategyJson.map(String) : [];
    const planned = selectProvidersWithinBudget(createProviders(strategy), order.product.maxProviderCostCents);
    const resultPromises = planned.map(async ({ provider, allowed }) => {
      if (!allowed) {
        await prisma.reportSource.upsert({ where: { reportId_providerName: { reportId: report.id, providerName: provider.name } }, update: { status: ProviderCallStatus.BLOCKED_BY_BUDGET }, create: { reportId: report.id, providerName: provider.name, status: ProviderCallStatus.BLOCKED_BY_BUDGET } });
        return { providerName: provider.name, status: 'BLOCKED_BY_BUDGET', confidence: 0, costCents: 0, responseTimeMs: 0, data: {} as VehicleData };
      }
      await prisma.reportSource.upsert({ where: { reportId_providerName: { reportId: report.id, providerName: provider.name } }, update: { status: ProviderCallStatus.RUNNING }, create: { reportId: report.id, providerName: provider.name, status: ProviderCallStatus.RUNNING } });
      const started = Date.now();
      try {
        const result = await provider.query({ plate: order.vehicle.licensePlate, correlationId });
        await prisma.$transaction([
          prisma.reportSource.update({ where: { reportId_providerName: { reportId: report.id, providerName: provider.name } }, data: { status: result.status as ProviderCallStatus, confidence: result.confidence, costCents: result.costCents, responseTimeMs: result.responseTimeMs, dataJson: sanitizePersonalData(result.data) as never, consultedAt: new Date() } }),
          prisma.apiLog.create({ data: { providerName: provider.name, endpoint: 'vehicle-query', costCents: result.costCents, status: result.status, responseTimeMs: result.responseTimeMs, correlationId } }),
        ]);
        return result;
      } catch (error) {
        const responseTimeMs = Date.now() - started;
        const message = error instanceof Error ? error.message : 'Falha desconhecida';
        await prisma.$transaction([
          prisma.reportSource.update({ where: { reportId_providerName: { reportId: report.id, providerName: provider.name } }, data: { status: ProviderCallStatus.FAILED, responseTimeMs, errorMessage: message, consultedAt: new Date() } }),
          prisma.apiLog.create({ data: { providerName: provider.name, endpoint: 'vehicle-query', costCents: 0, status: 'FAILED', responseTimeMs, correlationId } }),
        ]);
        return { providerName: provider.name, status: 'FAILED', confidence: 0, costCents: 0, responseTimeMs, data: {} as VehicleData };
      }
    });

    const results = await Promise.all(resultPromises);
    if (!results.some((item) => item.status === 'SUCCESS')) {
      throw new Error('NO_PROVIDER_DATA: nenhuma fonte retornou dados suficientes para emitir um laudo confiável.');
    }
    const compiled = results.reduce<VehicleData>((acc, item) => ({ ...acc, ...item.data }), { plate: order.vehicle.licensePlate });
    compiled.debts_ratio_vs_fipe = calculateDebtRatio(compiled.debtsTotalCents, compiled.fipeValueCents);
    const sanitized = sanitizePersonalData(compiled);
    const score = calculateAutoScore(sanitized);
    const hasFailure = results.some((item) => !['SUCCESS', 'NO_DATA'].includes(item.status));
    const status = hasFailure ? ReportStatus.PARTIALLY_COMPLETED : ReportStatus.READY;
    const reportJson = {
      meta: { reportId: report.publicId, generatedAt: new Date().toISOString(), product: order.product.code, scoreVersion: score.version, demo: (process.env.DEMO_DATA_MODE ?? 'true') === 'true', correlationId },
      vehicle: sanitized,
      autoscore: score,
      sources: results.map((item) => ({ provider: item.providerName, status: item.status, confidence: item.confidence, consultedAt: new Date().toISOString() })),
      disclaimer: 'Relatório informativo. Confirme os documentos e realize inspeção técnica antes de qualquer decisão.',
    };
    const pdf = await renderReportPdf({ reportId: report.publicId, vehicle: sanitized, score, demo: (process.env.DEMO_DATA_MODE ?? 'true') === 'true', sources: reportJson.sources });
    const objectKey = `reports/${new Date().getUTCFullYear()}/${report.publicId}.pdf`;
    await uploadPdf(objectKey, pdf);
    await prisma.$transaction([
      prisma.report.update({ where: { id: report.id }, data: { status, autoscoreScore: score.score, scoreVersion: score.version, reportJson: reportJson as never, pdfObjectKey: objectKey, generatedAt: new Date() } }),
      prisma.order.update({ where: { id: orderId }, data: { status: status === ReportStatus.READY ? OrderStatus.READY : OrderStatus.PARTIALLY_COMPLETED } }),
    ]);
    await notifyWhatsApp(order.user.phone, report.publicId);
    return { reportId: report.publicId, status };
  } catch (error) {
    await prisma.$transaction([
      prisma.report.update({ where: { id: report.id }, data: { status: ReportStatus.FAILED } }),
      prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.FAILED } }),
    ]);
    throw error;
  }
}
