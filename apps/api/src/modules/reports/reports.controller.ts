import { Controller, ForbiddenException, Get, Headers, NotFoundException, Param, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../infrastructure/prisma.module';
import { StorageService } from '../../infrastructure/storage.module';
import { safeHashEquals } from '../../common/security';
import { CurrentUser, Public, type AuthUser } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly prisma: PrismaService, private readonly storage: StorageService) {}

  @Get(':publicId')
  @UseGuards(JwtAuthGuard)
  async authenticatedReport(@Param('publicId') publicId: string, @CurrentUser() user: AuthUser) {
    const report = await this.prisma.report.findUnique({ where: { publicId }, include: { order: true, sources: true, vehicle: true } });
    if (!report) throw new NotFoundException('Laudo não localizado.');
    if (report.order.userId !== user.id && user.role !== 'ADMIN') throw new ForbiddenException('Acesso negado.');
    return { id: report.publicId, status: report.status, autoscoreScore: report.autoscoreScore, reportJson: report.reportJson, generatedAt: report.generatedAt, pdfAvailable: Boolean(report.pdfObjectKey), sources: report.sources };
  }

  @Get(':publicId/download-auth')
  @UseGuards(JwtAuthGuard)
  async authenticatedDownload(@Param('publicId') publicId: string, @CurrentUser() user: AuthUser) {
    const report = await this.prisma.report.findUnique({ where: { publicId }, include: { order: true } });
    if (!report?.pdfObjectKey) throw new NotFoundException('PDF ainda não disponível.');
    if (report.order.userId !== user.id && user.role !== 'ADMIN') throw new ForbiddenException('Acesso negado.');
    return { url: await this.storage.signedDownloadUrl(report.pdfObjectKey), expiresInSeconds: Number(process.env.PDF_SIGNED_URL_TTL_SECONDS ?? 900) };
  }

  @Public() @Get(':publicId/download')
  async download(@Param('publicId') publicId: string, @Headers('x-order-access-token') token?: string) {
    if (!token) throw new UnauthorizedException('Token ausente.');
    const report = await this.prisma.report.findUnique({ where: { publicId }, include: { order: true } });
    if (!report?.pdfObjectKey) throw new NotFoundException('PDF ainda não disponível.');
    if (!safeHashEquals(report.order.accessTokenHash, token)) throw new UnauthorizedException('Token inválido.');
    return { url: await this.storage.signedDownloadUrl(report.pdfObjectKey), expiresInSeconds: Number(process.env.PDF_SIGNED_URL_TTL_SECONDS ?? 900) };
  }
}
