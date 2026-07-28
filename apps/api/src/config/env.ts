import { z } from 'zod';

const booleanString = z.preprocess((value) => value === 'true' ? true : value === 'false' ? false : value, z.boolean());

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3001),
  API_PUBLIC_URL: z.string().url().default('http://localhost:3001'),
  WEB_PUBLIC_URL: z.string().url().default('http://localhost:3000'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().default(30),
  ORDER_TOKEN_PEPPER: z.string().min(24),
  DATA_ENCRYPTION_KEY_BASE64: z.string().refine((value) => { try { return Buffer.from(value, 'base64').length === 32; } catch { return false; } }, 'A chave de criptografia deve ter 32 bytes em Base64.'),
  PAYMENT_PROVIDER: z.enum(['mock', 'asaas']).default('mock'),
  ASAAS_API_URL: z.string().url().default('https://api.asaas.com/v3'),
  ASAAS_API_KEY: z.string().optional(),
  ASAAS_WEBHOOK_TOKEN: z.string().optional(),
  PIX_EXPIRATION_MINUTES: z.coerce.number().default(30),
  PREVIEW_PROVIDER: z.enum(['none', 'demo', 'http']).default('demo'),
  VEHICLE_PREVIEW_API_URL: z.string().url().optional(),
  VEHICLE_PREVIEW_API_TOKEN: z.string().optional(),
  PREVIEW_CACHE_TTL_SECONDS: z.coerce.number().default(2592000),
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().default('auto'),
  S3_BUCKET: z.string().default('autodata-reports'),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_FORCE_PATH_STYLE: booleanString.default(true),
  PDF_SIGNED_URL_TTL_SECONDS: z.coerce.number().default(900),
}).superRefine((value, ctx) => {
  if (value.PAYMENT_PROVIDER === 'asaas') {
    if (!value.ASAAS_API_KEY) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ASAAS_API_KEY'], message: 'Obrigatória quando PAYMENT_PROVIDER=asaas.' });
    if (!value.ASAAS_WEBHOOK_TOKEN || value.ASAAS_WEBHOOK_TOKEN.length < 24) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ASAAS_WEBHOOK_TOKEN'], message: 'Use um token de webhook com pelo menos 24 caracteres.' });
  }
  if (value.PREVIEW_PROVIDER === 'http' && !value.VEHICLE_PREVIEW_API_URL) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['VEHICLE_PREVIEW_API_URL'], message: 'Obrigatória quando PREVIEW_PROVIDER=http.' });
  }
  const s3Values = [value.S3_ENDPOINT, value.S3_ACCESS_KEY_ID, value.S3_SECRET_ACCESS_KEY];
  if (s3Values.some(Boolean) && !s3Values.every(Boolean)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['S3_ENDPOINT'], message: 'Endpoint e credenciais S3/R2 devem ser configurados em conjunto.' });
  }
});

export type AppEnv = z.infer<typeof schema>;
export function validateEnv(input: Record<string, unknown>): AppEnv {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new Error(`Configuração inválida: ${parsed.error.message}`);
  }
  return parsed.data;
}
