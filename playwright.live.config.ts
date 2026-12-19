import { defineConfig, devices } from '@playwright/test';

/** Post-deploy verification against the published site (npm run test:live). */
export const LIVE_URL = process.env.LIVE_URL ?? 'https://teamsnaptiva.github.io/opendough/';

export default defineConfig({
  testDir: './e2e-live',
  timeout: 120_000,
  retries: 1,
  reporter: [['list'], ['json', { outputFile: 'reports/playwright-live.json' }]],
  use: { baseURL: LIVE_URL, locale: 'tr-TR', serviceWorkers: 'allow' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
