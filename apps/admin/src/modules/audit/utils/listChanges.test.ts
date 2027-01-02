import { describe, expect, it } from 'vitest';

import { listChanges } from './listChanges';

describe('listChanges', () => {
  it('leaves out the fields that stayed the same', () => {
    const changes = listChanges({
      before: { role: 'support', isActive: true },
      after: { role: 'analyst', isActive: true },
    });

    expect(changes).toEqual([{ field: 'role', before: 'support', after: 'analyst' }]);
  });

  it('gives every value of a new record', () => {
    expect(listChanges({ before: null, after: { name: 'Leo' } })).toEqual([
      { field: 'name', before: undefined, after: 'Leo' },
    ]);
  });
});
