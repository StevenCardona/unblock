import { describe, expect, it } from 'vitest';

import { createLogger } from './logger.ts';

describe('createLogger', () => {
  it('removes credentials, headers and bodies from any log call', () => {
    const logLines: string[] = [];
    const logger = createLogger('info', { write: (line) => logLines.push(line) });
    const error = Object.assign(new Error('failed'), { body: 'private-body' });

    logger.info({ token: 'private-token', user: { userId: 'user-1', password: 'private-password' } }, 'signed in');
    logger.error({ err: error, request: { headers: { cookie: 'private-cookie' } } }, 'failed');

    expect(logLines.join('')).not.toContain('private-');
    expect(logLines[0]).toContain('user-1');
  });
});
