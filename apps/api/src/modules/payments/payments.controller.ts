import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators';
import { PaymentService } from './payments.service';

@ApiTags('webhooks')
@Controller('webhooks')
export class PaymentsController {
  constructor(private readonly payments: PaymentService) {}
  @Public() @Post('pix')
  webhook(@Headers() headers: Record<string, string | string[] | undefined>, @Body() body: unknown) { return this.payments.handleWebhook(headers, body); }
}
