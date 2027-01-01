import { defineConfig } from '@playwright/test';

// Ports of their own, so the run never touches the apps of `pnpm dev`
const apiUrl = 'http://localhost:5456';
const webUrl = 'http://localhost:3802';
const isCi = process.env['CI'] !== undefined;

export default defineConfig({
  testDir: './e2e',
  timeout: 150_000,
  expect: { timeout: 15_000 },
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: isCi ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: webUrl,
    actionTimeout: 15_000,
    // Installed on the developers' computers and on the runners of GitHub: nothing to download
    channel: 'chrome',
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      // The log keeps the emails of the console transport, where the tests read the codes
      command: 'pnpm --filter @unblock/api build && pnpm --filter @unblock/api start > e2e/api.log',
      url: `${apiUrl}/health`,
      env: {
        NODE_ENV: 'development',
        API_PORT: '5456',
        WEB_ORIGIN: webUrl,
        AI_FAKE: 'true',
        EMAIL_TRANSPORT: 'console',
      },
      timeout: 120_000,
    },
    {
      command: 'pnpm exec next build && pnpm exec next start --port 3802',
      url: webUrl,
      env: { API_URL: apiUrl, NEXT_PUBLIC_SITE_URL: webUrl },
      timeout: 240_000,
    },
  ],
});
