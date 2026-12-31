import { globSync } from 'node:fs';
import { dirname } from 'node:path/posix';

import { describe, expect, it } from 'vitest';

import { publicRoutes } from './publicRoutes';

describe('publicRoutes', () => {
  it('lists every page under app/[locale] and nothing else', () => {
    const pageFiles = globSync('**/page.tsx', { cwd: 'src/app/[locale]' });
    const pagePaths = pageFiles.map((file) => {
      const folder = dirname(file.replaceAll('\\', '/'));

      return folder === '.' ? '/' : `/${folder}`;
    });

    expect(publicRoutes.map((route) => route.path).sort()).toEqual(pagePaths.sort());
  });
});
