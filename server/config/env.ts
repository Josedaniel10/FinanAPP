import dotenv from 'dotenv';
import { randomBytes } from 'crypto';
import { z } from 'zod';

dotenv.config();

const ephemeralJwtSecret = randomBytes(32).toString('hex');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  JWT_SECRET: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0 ? val.trim() : ephemeralJwtSecret
    ),
  JWT_EXPIRES_IN: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0 ? val.trim() : '7d'
    ),
  MONGODB_URI: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0 ? val.trim() : undefined
    ),
  MONGODB_DB_NAME: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0 ? val.trim() : 'finanapp'
    ),
  GEMINI_API_KEY: z.string().optional(),
  ADMIN_SEED_PASSWORD: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0 ? val.trim() : undefined
    ),
  CORS_ORIGIN: z
    .string()
    .optional()
    .transform((val) =>
      val && val.trim().length > 0
        ? val.split(',').map((o) => o.trim()).filter(Boolean)
        : []
    ),
});

export const env = envSchema.parse(process.env);
