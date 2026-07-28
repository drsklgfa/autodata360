import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { PrismaService } from '../../infrastructure/prisma.module';
import { hashToken, randomToken } from '../../common/security';
import { parseOrThrow } from '../../common/zod';

const registerSchema = z.object({
  name: z.string().min(3).max(120), email: z.string().email(), phone: z.string().min(10).max(20).optional(), password: z.string().min(10).max(200),
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const refreshSchema = z.object({ refreshToken: z.string().min(20) });

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(input: unknown) {
    const data = parseOrThrow(registerSchema, input);
    const email = data.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing?.passwordHash) throw new BadRequestException('E-mail já cadastrado.');
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = existing
      ? await this.prisma.user.update({ where: { id: existing.id }, data: { name: data.name, phone: data.phone, passwordHash } })
      : await this.prisma.user.create({ data: { name: data.name, email, phone: data.phone, passwordHash } });
    return this.issueTokens(user.id, user.email, user.role);
  }

  async login(input: unknown) {
    const data = parseOrThrow(loginSchema, input);
    const user = await this.prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user?.passwordHash || !user.isActive || !(await bcrypt.compare(data.password, user.passwordHash))) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }
    return this.issueTokens(user.id, user.email, user.role);
  }

  async refresh(input: unknown) {
    const { refreshToken } = parseOrThrow(refreshSchema, input);
    let payload: { sub: string; email: string; role: UserRole; jti: string };
    try { payload = await this.jwt.verifyAsync(refreshToken, { secret: process.env.JWT_REFRESH_SECRET }); }
    catch { throw new UnauthorizedException('Refresh token inválido.'); }
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(refreshToken, process.env.JWT_REFRESH_SECRET) } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) throw new UnauthorizedException('Sessão expirada.');
    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    return this.issueTokens(payload.sub, payload.email, payload.role);
  }

  private async issueTokens(id: string, email: string, role: UserRole) {
    const jti = randomToken(16);
    const accessToken = await this.jwt.signAsync({ id, email, role }, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: process.env.JWT_ACCESS_TTL ?? '15m' } as never);
    const refreshToken = await this.jwt.signAsync({ sub: id, email, role, jti }, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: `${Number(process.env.JWT_REFRESH_TTL_DAYS ?? 30)}d` } as never);
    await this.prisma.refreshToken.create({ data: { userId: id, tokenHash: hashToken(refreshToken, process.env.JWT_REFRESH_SECRET), expiresAt: new Date(Date.now() + Number(process.env.JWT_REFRESH_TTL_DAYS ?? 30) * 86400000) } });
    return { accessToken, refreshToken, user: { id, email, role } };
  }
}
