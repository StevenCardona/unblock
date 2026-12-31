import { describe, expect, it } from 'vitest';

import { parseEnv } from './env.ts';

const databaseUrl = 'postgresql://owner:private-value@localhost/unblock';
const validEnv = {
  NODE_ENV: 'development',
  API_PORT: '5446',
  TRUST_PROXY_HOPS: '0',
  DATABASE_URL: databaseUrl,
  DATABASE_DIRECT_URL: databaseUrl,
  WEB_ORIGIN: 'http://localhost:3002',
  ADMIN_ORIGIN: 'http://localhost:3003',
  BETTER_AUTH_SECRET: 'a-secret-only-for-tests-of-32-characters',
  EMAIL_TRANSPORT: 'console',
  GEMINI_API_KEY: 'gemini-key',
  GROQ_API_KEY: 'groq-key',
};

describe('parseEnv', () => {
  it('returns typed values', () => {
    const env = parseEnv(validEnv);

    expect(env).toEqual({ ...validEnv, API_PORT: 5446, TRUST_PROXY_HOPS: 0, AI_FAKE: 'false' });
  });

  it('names every missing or invalid key without showing its value', () => {
    const readEnv = () => parseEnv({ ...validEnv, API_PORT: 'private-value', DATABASE_URL: 'https://private-value' });

    expect(readEnv).toThrow('Missing or invalid environment variables: API_PORT, DATABASE_URL');
    expect(readEnv).not.toThrow('private-value');
  });

  it('needs the provider keys only when AI is real', () => {
    const envWithoutKeys = { ...validEnv, GEMINI_API_KEY: undefined, GROQ_API_KEY: undefined };

    expect(() => parseEnv(envWithoutKeys)).toThrow('GEMINI_API_KEY, GROQ_API_KEY');
    expect(parseEnv({ ...envWithoutKeys, AI_FAKE: 'true' }).AI_FAKE).toBe('true');
  });

  it('refuses fake AI in production', () => {
    expect(() => parseEnv({ ...validEnv, NODE_ENV: 'production', AI_FAKE: 'true' })).toThrow('AI_FAKE');
  });

  it('refuses emails printed in the log in production', () => {
    const readEnv = () => parseEnv({ ...validEnv, NODE_ENV: 'production' });

    expect(readEnv).toThrow('EMAIL_TRANSPORT');
  });

  it('needs the Resend keys only when emails are delivered', () => {
    expect(() => parseEnv({ ...validEnv, EMAIL_TRANSPORT: 'resend' })).toThrow('RESEND_API_KEY, EMAIL_FROM');
  });
});
