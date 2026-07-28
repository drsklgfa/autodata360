import { Body, Controller, Get, Headers, MessageEvent, Param, Post, Sse, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Observable, interval, from, map, switchMap, takeWhile } from 'rxjs';
import { CurrentUser, Public, type AuthUser } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/guards';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Get('mine') @UseGuards(JwtAuthGuard) mine(@CurrentUser() user: AuthUser) { return this.orders.listForUser(user.id); }
  @Public() @Post('guest') createGuest(@Body() body: unknown) { return this.orders.createGuest(body); }
  @Public() @Post(':publicId/demo-confirm') demoConfirm(@Param('publicId') publicId: string, @Headers('x-order-access-token') token?: string) { return this.orders.confirmDemo(publicId, token); }
  @Public() @Get(':publicId/status') status(@Param('publicId') publicId: string, @Headers('x-order-access-token') token?: string) { return this.orders.status(publicId, token); }

  @Public() @Sse(':publicId/events')
  events(@Param('publicId') publicId: string, @Headers('x-order-access-token') token?: string): Observable<MessageEvent> {
    return interval(2000).pipe(
      switchMap(() => from(this.orders.status(publicId, token))),
      map((data) => ({ type: 'order-status', data }) as MessageEvent),
      takeWhile((event) => !['READY', 'FAILED', 'EXPIRED', 'CANCELLED'].includes((event.data as any).orderStatus), true),
    );
  }
}
