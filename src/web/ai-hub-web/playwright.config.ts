import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright e2e — covers the V1 workflow (IDEA §85):
 * "I need a free AI coding model" → search → filter → compare → see limits →
 * see verification → check local run → read guide → save to watchlist.
 * Initially basic smoke tests; expanded in later phases.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
