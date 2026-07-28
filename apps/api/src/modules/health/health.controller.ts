import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import IORedis from 'ioredis';
import { PrismaService } from '../../infrastructure/prisma.module';
import { REDIS } from '../../infrastructure/redis.module';
import { Public } from '../auth/decorators';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService, @Inject(REDIS) private readonly redis: IORedis) {}
  @Public() @Get()
  async health() {
    await Promise.all([this.prisma.$queryRaw`SELECT 1`, this.redis.ping()]);
    return { status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() };
  }
}
