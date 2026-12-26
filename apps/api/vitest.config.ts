import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.ts'],
    globalSetup: 'src/testing/prepare-test-database.ts',
    // Starting an in-process Postgres takes seconds on a busy machine
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
});
