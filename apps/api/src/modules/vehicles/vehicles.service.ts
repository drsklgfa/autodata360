import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import IORedis from 'ioredis';
import { isValidBrazilianPlate, normalizePlate, type VehiclePreview } from '@autodata/shared';
import { REDIS } from '../../infrastructure/redis.module';
import { PrismaService } from '../../infrastructure/prisma.module';

@Injectable()
export class VehiclesService {
  constructor(@Inject(REDIS) private readonly redis: IORedis, private readonly prisma: PrismaService) {}

  async preview(rawPlate: string): Promise<VehiclePreview> {
    const plate = normalizePlate(rawPlate);
    if (!isValidBrazilianPlate(plate)) throw new BadRequestException('Placa brasileira inválida.');
    const key = `plate:${plate}:preview`;
    const cached = await this.redis.get(key);
    if (cached) return JSON.parse(cached) as VehiclePreview;

    const result = await this.resolvePreview(plate);
    await this.redis.set(key, JSON.stringify(result), 'EX', Number(process.env.PREVIEW_CACHE_TTL_SECONDS ?? 2592000));
    await this.prisma.vehicle.upsert({ where: { licensePlate: plate }, update: { staticDataJson: result as never }, create: { licensePlate: plate, staticDataJson: result as never } });
    return result;
  }

  private async resolvePreview(plate: string): Promise<VehiclePreview> {
    if (process.env.PREVIEW_PROVIDER === 'http') {
      if (!process.env.VEHICLE_PREVIEW_API_URL) throw new Error('VEHICLE_PREVIEW_API_URL não configurada.');
      const url = new URL(process.env.VEHICLE_PREVIEW_API_URL);
      url.searchParams.set('plate', plate);
      const response = await fetch(url, { headers: process.env.VEHICLE_PREVIEW_API_TOKEN ? { Authorization: `Bearer ${process.env.VEHICLE_PREVIEW_API_TOKEN}` } : undefined, signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`Falha no provedor de preview: ${response.status}`);
      const data = await response.json() as Partial<VehiclePreview>;
      return { plate, valid: true, source: 'licensed-http-provider', isDemo: false, message: 'Veículo localizado em fonte autorizada.', ...data };
    }
    if (process.env.PREVIEW_PROVIDER === 'demo') {
      const examples = [
        ['VOLKSWAGEN', 'GOLF GTI', 2020, 'São Paulo', 'SP'],
        ['TOYOTA', 'COROLLA XEI', 2021, 'Campinas', 'SP'],
        ['CHEVROLET', 'ONIX PREMIER', 2022, 'Belo Horizonte', 'MG'],
      ] as const;
      const chosen = examples[plate.charCodeAt(0) % examples.length];
      return { plate, valid: true, brand: chosen[0], model: chosen[1], year: chosen[2], city: chosen[3], state: chosen[4], source: 'demo', isDemo: true, message: 'Demonstração fictícia. Configure um provedor autorizado para dados reais.' };
    }
    return { plate, valid: true, source: 'validation-only', isDemo: false, message: 'Placa válida e pronta para consulta paga.' };
  }
}
