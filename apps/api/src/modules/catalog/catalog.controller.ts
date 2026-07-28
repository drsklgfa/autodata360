import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../infrastructure/prisma.module';
import { Public } from '../auth/decorators';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly prisma: PrismaService) {}
  @Public() @Get('products')
  async products() {
    const products = await this.prisma.product.findMany({ where: { enabled: true }, orderBy: { priceCents: 'asc' } });
    return products.map(({ id, code, name, description, priceCents, featuresJson }) => ({ id, code, name, description, priceCents, features: featuresJson }));
  }
}
