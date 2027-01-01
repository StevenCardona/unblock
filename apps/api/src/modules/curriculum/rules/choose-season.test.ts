import { describe, expect, it } from 'vitest';

import { chooseSeason } from './choose-season.ts';

describe('chooseSeason', () => {
  it.each([
    ['the same level in every skill', { L: 5, S: 5, R: 5, W: 5 }, 'A2'],
    ['two skills in the higher level', { L: 8, S: 2, R: 8, W: 2 }, 'B1'],
    ['only one skill in the higher level', { L: 8, S: 2, R: 2, W: 2 }, 'A1'],
    ['the last sublevel of a level', { L: 3, S: 3, R: 3, W: 3 }, 'A1'],
    ['a level without a published season', { L: 13, S: 13, R: 11, W: 2 }, 'B1'],
  ] as const)('with %s', (_case, sublevels, season) => {
    expect(chooseSeason(sublevels, ['A1', 'A2', 'B1'])).toBe(season);
  });
});
