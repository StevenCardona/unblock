import { z } from 'zod';

const envSchema = z.object({
  API_URL: z.url().default('http://localhost:5446'),
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3002'),
});

/** Server only: the browser never needs these values. */
export const env = envSchema.parse(process.env);
