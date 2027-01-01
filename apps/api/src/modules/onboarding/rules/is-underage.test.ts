import { expect, it } from 'vitest';

import { isUnderage } from './is-underage.ts';

// KB 02 §7
it.each([
  ['turns 18 tomorrow', '2009-01-02', true],
  ['turns 18 today', '2009-01-01', false],
  ['is 30', '1996-03-14', false],
])('tells whether someone who %s is under 18', (_case, birthDate, underage) => {
  expect(isUnderage(birthDate, '2027-01-01')).toBe(underage);
});
