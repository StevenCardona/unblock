import { z } from 'zod';

const integerFromText = z.string().regex(/^\d+$/).transform(Number);

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

const httpOrigin = z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin);

const commonEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  API_PORT: integerFromText.pipe(z.int().min(1).max(65_535)),
  TRUST_PROXY_HOPS: integerFromText.pipe(z.int().max(10)),
  DATABASE_URL: postgresUrl,
  DATABASE_DIRECT_URL: postgresUrl,
  WEB_ORIGIN: httpOrigin,
  ADMIN_ORIGIN: httpOrigin,
  BETTER_AUTH_SECRET: z.string().min(32),
});

// With AI_FAKE=true no provider is called, so its keys are not needed
const aiEnvSchema = z.discriminatedUnion('AI_FAKE', [
  z.object({ AI_FAKE: z.literal('true') }),
  z.object({ AI_FAKE: z.literal('false'), GEMINI_API_KEY: z.string().min(1), GROQ_API_KEY: z.string().min(1) }),
]);

const emailEnvSchema = z.discriminatedUnion('EMAIL_TRANSPORT', [
  z.object({ EMAIL_TRANSPORT: z.literal('console') }),
  z.object({ EMAIL_TRANSPORT: z.literal('resend'), RESEND_API_KEY: z.string().min(1), EMAIL_FROM: z.string().min(1) }),
]);

const envSchema = commonEnvSchema
  .and(aiEnvSchema)
  .and(emailEnvSchema)
  .refine((env) => env.NODE_ENV !== 'production' || env.AI_FAKE === 'false', {
    path: ['AI_FAKE'],
    error: 'Invented AI answers must never reach learners',
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.EMAIL_TRANSPORT !== 'console', {
    path: ['EMAIL_TRANSPORT'],
    error: 'The console transport prints codes in the log',
  });

export type Env = z.infer<typeof envSchema>;

/** Validates the environment. The error names the invalid keys, never their values. */
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const parsedEnv = envSchema.safeParse({ AI_FAKE: 'false', ...source });

  if (!parsedEnv.success) {
    const invalidKeys = new Set(parsedEnv.error.issues.map((issue) => issue.path.join('.')));

    throw new Error(`Missing or invalid environment variables: ${[...invalidKeys].join(', ')}`);
  }

  return parsedEnv.data;
}

/** For the entry points: an invalid environment ends the process before anything starts. */
export function readEnvOrExit(): Env {
  try {
    return parseEnv(process.env);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid environment';

    process.stderr.write(`${reason}\n`);
    process.exit(1);
  }
}
