import { z } from 'zod';
const booleanString = z.preprocess((value) => value === 'true' ? true : value === 'false' ? false : value, z.boolean());
const schema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  DEMO_DATA_MODE: booleanString.default(true),
  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default('auto'),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_FORCE_PATH_STYLE: booleanString.default(true),
  WHATSAPP_ENABLED: booleanString.default(false),
  EVOLUTION_API_URL: z.string().url().optional(),
  EVOLUTION_API_KEY: z.string().optional(),
  EVOLUTION_INSTANCE: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.WHATSAPP_ENABLED) {
    if (!value.EVOLUTION_API_URL) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['EVOLUTION_API_URL'], message: 'Obrigatória quando WHATSAPP_ENABLED=true.' });
    if (!value.EVOLUTION_API_KEY) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['EVOLUTION_API_KEY'], message: 'Obrigatória quando WHATSAPP_ENABLED=true.' });
    if (!value.EVOLUTION_INSTANCE) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['EVOLUTION_INSTANCE'], message: 'Obrigatória quando WHATSAPP_ENABLED=true.' });
  }
});
export const env = schema.parse(process.env);
