import { describe, expect, it } from 'vitest';

import { signUpDetailsSchema } from './sign-up.ts';

const details = {
  consents: { termsVersion: '1.0', privacyVersion: '1.0', isAdult: true },
  uiLanguage: 'es',
  timezone: 'America/Bogota',
};

describe('signUpDetailsSchema', () => {
  it('accepts every consent with a real timezone', () => {
    expect(signUpDetailsSchema.parse(details)).toEqual(details);
  });

  it.each([
    ['someone who is not an adult', { ...details, consents: { ...details.consents, isAdult: false } }],
    ['consents without a version', { ...details, consents: { isAdult: true } }],
    ['a timezone that does not exist', { ...details, timezone: 'America/Macondo' }],
    ['a language the product does not have', { ...details, uiLanguage: 'fr' }],
  ])('rejects %s', (_case, invalidDetails) => {
    expect(signUpDetailsSchema.safeParse(invalidDetails).success).toBe(false);
  });
});
