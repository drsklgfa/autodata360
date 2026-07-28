import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { PaymentsModule } from '../payments/payments.module';
@Module({ imports: [AuthModule, PaymentsModule], controllers: [AdminController] })
export class AdminModule {}
