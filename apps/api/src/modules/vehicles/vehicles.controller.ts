import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../auth/decorators';
import { VehiclesService } from './vehicles.service';

@ApiTags('vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}
  @Public() @Throttle({ default: { limit: 20, ttl: 60000 } }) @Get('preview/:plate')
  preview(@Param('plate') plate: string) { return this.vehicles.preview(plate); }
}
