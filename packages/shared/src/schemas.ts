import { z } from 'zod';
import { isValidBrazilianPlate, normalizePlate } from './plate';

export const plateSchema = z
  .string()
  .transform(normalizePlate)
  .refine(isValidBrazilianPlate, 'Placa brasileira inválida');

export const guestOrderSchema = z.object({
  plate: plateSchema,
  productCode: z.enum(['ESSENCIAL', 'COMPLETO']),
  customer: z.object({
    name: z.string().min(3).max(120),
    email: z.string().email(),
    phone: z.string().min(10).max(20),
    cpfCnpj: z.string().min(11).max(18).optional(),
  }),
  idempotencyKey: z.string().min(12).max(120),
  acceptTerms: z.literal(true),
});

export type GuestOrderInput = z.infer<typeof guestOrderSchema>;
