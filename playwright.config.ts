import { defineConfig, devices } from '@playwright/test';

const uiBaseURL = process.env.E2E_BASE_URL ?? 'http://localhost:4200';
const apiBaseURL = process.env.API_BASE_URL ?? 'http://localhost:8091';

export default defineConfig({
  testDir: './tests',
  globalTimeout: 10 * 60 * 1000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: uiBaseURL,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: '**/e2e/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: { baseURL: apiBaseURL },
    },
  ],
});