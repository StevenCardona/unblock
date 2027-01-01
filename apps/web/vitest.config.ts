import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    // Its middleware imports `next/server` without the extension that Node asks for
    server: { deps: { inline: ['next-intl'] } },
  },
});
