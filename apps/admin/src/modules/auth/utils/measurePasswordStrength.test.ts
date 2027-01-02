import { describe, expect, it } from 'vitest';

import { measurePasswordStrength } from './measurePasswordStrength';

describe('measurePasswordStrength', () => {
  it.each([
    { password: '', strength: 0 },
    { password: 'abc123', strength: 1 },
    { password: 'onlyletters', strength: 2 },
    { password: 'letters2026', strength: 3 },
    { password: 'three long words', strength: 4 },
  ])('gives $strength to "$password"', ({ password, strength }) => {
    expect(measurePasswordStrength(password)).toBe(strength);
  });
});
