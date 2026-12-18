import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

/** Captures the README screenshots from the real production build (npm run screenshots). */
export default defineConfig({
  ...base,
  testDir: './screenshots',
  reporter: 'list',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
