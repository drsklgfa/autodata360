import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { AuthModule } from '../auth/auth.module';
@Module({ imports: [AuthModule], controllers: [ReportsController] })
export class ReportsModule {}
