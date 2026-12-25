import { z } from 'zod';

const integerFromText = z.string().regex(/^\d+$/).transform(Number);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  API_PORT: integerFromText.pipe(z.int().min(1).max(65_535)),
  TRUST_PROXY_HOPS: integerFromText.pipe(z.int().max(10)),
});

export type Env = z.infer<typeof envSchema>;

/** Validates the environment. The error names the invalid keys, never their values. */
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const parsedEnv = envSchema.safeParse(source);

  if (!parsedEnv.success) {
    const invalidKeys = new Set(parsedEnv.error.issues.map((issue) => issue.path.join('.')));

    throw new Error(`Missing or invalid environment variables: ${[...invalidKeys].join(', ')}`);
  }

  return parsedEnv.data;
}
