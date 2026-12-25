import { describe, expect, it } from 'vitest';

import { parseEnv } from './env.ts';

const validEnv = { NODE_ENV: 'development', API_PORT: '5446', TRUST_PROXY_HOPS: '0' };

describe('parseEnv', () => {
  it('returns typed values', () => {
    const env = parseEnv(validEnv);

    expect(env).toEqual({ NODE_ENV: 'development', API_PORT: 5446, TRUST_PROXY_HOPS: 0 });
  });

  it('names every missing or invalid key without showing its value', () => {
    const readEnv = () => parseEnv({ NODE_ENV: 'development', API_PORT: 'private-value', TRUST_PROXY_HOPS: '' });

    expect(readEnv).toThrow('Missing or invalid environment variables: API_PORT, TRUST_PROXY_HOPS');
    expect(readEnv).not.toThrow('private-value');
  });
});
