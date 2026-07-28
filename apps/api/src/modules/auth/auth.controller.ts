import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './decorators';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public() @Post('register') register(@Body() body: unknown) { return this.auth.register(body); }
  @Public() @Post('login') login(@Body() body: unknown) { return this.auth.login(body); }
  @Public() @Post('refresh') refresh(@Body() body: unknown) { return this.auth.refresh(body); }
}
