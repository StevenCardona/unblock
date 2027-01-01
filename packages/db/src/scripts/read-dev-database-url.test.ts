import { describe, expect, it } from 'vitest';

import { readDevDatabaseUrl } from './read-dev-database-url.ts';

const devHost = 'ep-odd-queen-boq0vhzr.c-11.us-east-2.aws.neon.tech';

describe('readDevDatabaseUrl', () => {
  it('returns the URL of the dev server', () => {
    const url = `postgresql://owner:private-value@${devHost}/neondb?sslmode=verify-full`;

    expect(readDevDatabaseUrl({ DATABASE_DIRECT_URL: url })).toBe(url);
  });

  it('returns the URL of a throwaway server on this machine, for the end-to-end tests of CI', () => {
    const url = 'postgresql://postgres:private-value@localhost:5432/unblock';

    expect(readDevDatabaseUrl({ DATABASE_DIRECT_URL: url })).toBe(url);
  });

  it.each([
    ['another server', 'postgresql://owner:private-value@production.example.com/neondb'],
    ['the pooled dev host', `postgresql://owner:private-value@${devHost.replace('.', '-pooler.')}/neondb`],
    [
      'a host overridden in the query',
      `postgresql://owner:private-value@${devHost}/neondb?host=production.example.com`,
    ],
    ['localhost overridden in the query', 'postgresql://owner:private-value@localhost/db?host=production.example.com'],
    ['a malformed URL', 'postgresql://owner:private-value@:not-a-port:/neondb'],
    ['a missing URL', undefined],
  ])('refuses %s without showing the password', (_case, url) => {
    const readUrl = () => readDevDatabaseUrl({ DATABASE_DIRECT_URL: url });

    expect(readUrl).toThrow(/^(Refused|DATABASE_DIRECT_URL)/);
    expect(readUrl).not.toThrow('private-value');
  });
});
