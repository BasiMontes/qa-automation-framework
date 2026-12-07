import { defineConfig, devices } from '@playwright/test';
import { apiBaseURL, uiBaseURL } from './config/environment';

export default defineConfig({
  testDir: './tests',
  globalTimeout: 10 * 60 * 1000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The local Toolshop UI runs Angular in dev mode (ng serve). A page load
  // executes hundreds of modules and blocks the main thread for seconds; two
  // or more concurrent browsers starve it and assertions time out before the
  // page renders. One worker is also the fastest wall-clock configuration
  // here, and matches CI.
  workers: 1,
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