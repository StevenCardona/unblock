import type { Env } from '@/env';

import { testOrigin } from './create-test-dependencies.ts';

const unusedDatabaseUrl = 'postgresql://unused.invalid/unused';

/** Only the values `buildApp` reads matter: the services come from the test dependencies. */
export const testEnv: Env = {
  NODE_ENV: 'test',
  API_PORT: 5446,
  TRUST_PROXY_HOPS: 0,
  DATABASE_URL: unusedDatabaseUrl,
  DATABASE_DIRECT_URL: unusedDatabaseUrl,
  WEB_ORIGIN: testOrigin,
  ADMIN_ORIGIN: 'http://localhost:3003',
  BETTER_AUTH_SECRET: 'unused-secret-of-at-least-32-characters',
  AI_FAKE: 'true',
  EMAIL_TRANSPORT: 'console',
};
