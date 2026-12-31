import { describe, expect, it } from 'vitest';

import { resolveProductLocale } from './resolveProductLocale';

describe('resolveProductLocale', () => {
  it.each([
    { savedLocale: 'en', acceptLanguage: 'es-CO,es;q=0.9', expected: 'en' },
    { savedLocale: undefined, acceptLanguage: 'en-US,en;q=0.9,es;q=0.8', expected: 'en' },
    { savedLocale: undefined, acceptLanguage: 'fr-FR,fr;q=0.9,en;q=0.8', expected: 'en' },
    { savedLocale: undefined, acceptLanguage: 'fr-FR', expected: 'es' },
    { savedLocale: undefined, acceptLanguage: null, expected: 'es' },
    { savedLocale: 'de', acceptLanguage: null, expected: 'es' },
  ])('gives $expected for cookie $savedLocale and browser $acceptLanguage', (visitor) => {
    expect(resolveProductLocale(visitor.savedLocale, visitor.acceptLanguage)).toBe(visitor.expected);
  });
});
