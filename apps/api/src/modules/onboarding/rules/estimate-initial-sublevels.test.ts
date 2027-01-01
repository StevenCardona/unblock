import { expect, it } from 'vitest';

import { estimateInitialSublevels } from './estimate-initial-sublevels.ts';

// KB 03 §4: 1 → A1.2, 2 → A2.2, 3 → B1.2, 4 → B2.2, 5 → C1.1
it('turns each slider into its sublevel', () => {
  expect(estimateInitialSublevels({ L: 1, S: 2, R: 3, W: 4 })).toEqual({ L: 2, S: 5, R: 8, W: 11 });
  expect(estimateInitialSublevels({ L: 5, S: 5, R: 5, W: 5 })).toEqual({ L: 13, S: 13, R: 13, W: 13 });
});

it('fails on a level that the slider does not have', () => {
  expect(() => estimateInitialSublevels({ L: 6, S: 1, R: 1, W: 1 })).toThrow('self level 6');
});
