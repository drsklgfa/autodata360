import { BadRequestException } from '@nestjs/common';
import type { ZodSchema } from 'zod';

export function parseOrThrow<T>(schema: ZodSchema<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new BadRequestException({ message: 'Dados inválidos', issues: parsed.error.issues });
  }
  return parsed.data;
}
