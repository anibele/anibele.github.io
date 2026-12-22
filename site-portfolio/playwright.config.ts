import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:4176', channel: 'chrome', reducedMotion: 'reduce' },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:4176',
    reuseExistingServer: true,
  },
});
