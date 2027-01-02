import { describe, expect, it } from 'vitest';

import { listSections } from './panelSections';

describe('listSections', () => {
  it.each([
    { role: 'super_admin', sections: ['admins', 'audit'] },
    { role: 'content_editor', sections: [] },
    { role: 'support', sections: [] },
    { role: 'analyst', sections: [] },
  ] as const)('gives $role only its sections', ({ role, sections }) => {
    expect(listSections(role)).toEqual(sections);
  });
});
