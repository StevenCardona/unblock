import { expect, it } from 'vitest';

import { findDateProblems } from './find-date-problems.ts';

const today = '2027-01-01';

it.each([
  ['a birth date', 'past', '1996-03-14', []],
  ['a birth date of tomorrow', 'past', '2027-01-02', [{ path: 'date', code: 'too_big' }]],
  ['a birth date of two centuries ago', 'past', '1826-01-01', [{ path: 'date', code: 'too_small' }]],
  ['a target of today', 'future', '2027-01-01', []],
  ['a target of yesterday', 'future', '2026-12-31', [{ path: 'date', code: 'too_small' }]],
] as const)('checks %s', (_case, dates, date, problems) => {
  const question = { key: 'date', config: { isOptional: false, min: null, max: null, dates } };

  expect(findDateProblems([question], { date: [date] }, today)).toEqual(problems);
});
