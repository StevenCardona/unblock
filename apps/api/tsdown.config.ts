import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/main.ts', 'src/worker.ts'],
  platform: 'node',
  fixedExtension: false,
  // Workspace packages are TypeScript source: they are bundled, npm packages are not
  deps: { alwaysBundle: [/^@unblock\//] },
});
