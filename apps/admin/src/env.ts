import { z } from 'zod';

const envSchema = z.object({ API_URL: z.url().default('http://localhost:5446') });

/** Server only: the browser never needs these values. */
export const env = envSchema.parse(process.env);
