import { expect, it } from 'vitest';

import { suggestCountry } from './suggest-country.ts';

it.each([
  ['America/Bogota', 'CO'],
  ['America/Argentina/Buenos_Aires', 'AR'],
  ['America/Buenos_Aires', 'AR'],
  ['America/Tijuana', 'MX'],
  ['Atlantic/Canary', 'ES'],
  ['Asia/Tokyo', undefined],
  ['UTC', undefined],
])('suggests for %s the country %s', (timezone, country) => {
  expect(suggestCountry(timezone, ['CO', 'MX', 'AR', 'ES', 'other'])).toBe(country);
});
