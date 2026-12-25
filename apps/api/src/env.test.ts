import { describe, expect, it } from 'vitest';

import { parseEnv } from './env.ts';

const databaseUrl = 'postgresql://owner:private-value@localhost/unblock';
const validEnv = {
  NODE_ENV: 'development',
  API_PORT: '5446',
  TRUST_PROXY_HOPS: '0',
  DATABASE_URL: databaseUrl,
  DATABASE_DIRECT_URL: databaseUrl,
};

describe('parseEnv', () => {
  it('returns typed values', () => {
    const env = parseEnv(validEnv);

    expect(env).toEqual({ ...validEnv, API_PORT: 5446, TRUST_PROXY_HOPS: 0 });
  });

  it('names every missing or invalid key without showing its value', () => {
    const readEnv = () => parseEnv({ ...validEnv, API_PORT: 'private-value', DATABASE_URL: 'https://private-value' });

    expect(readEnv).toThrow('Missing or invalid environment variables: API_PORT, DATABASE_URL');
    expect(readEnv).not.toThrow('private-value');
  });
});
