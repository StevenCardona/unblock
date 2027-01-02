import { describe, expect, it } from 'vitest';

import { readAuthenticatorKey } from './readAuthenticatorKey';

describe('readAuthenticatorKey', () => {
  it('splits the key of the address in groups of 4', () => {
    const totpUri = 'otpauth://totp/Unblock:ana@example.com?secret=ABCDEFGHIJ&issuer=Unblock';

    expect(readAuthenticatorKey(totpUri)).toBe('ABCD EFGH IJ');
  });
});
