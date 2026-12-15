import { defineConfig, devices } from '@playwright/test';

const workers = Number(process.env.WORKERS ?? '1');
if (!Number.isSafeInteger(workers) || workers < 1) {
  throw new Error('WORKERS must be a positive integer');
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers, // Conservative default while public site access is blocked; configurable.
  retries: 0, // Surface failures rather than masking them.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.gov.il',
    ...devices['Desktop Chrome'],
    locale: 'he-IL',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    launchOptions: process.env.CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE }
      : {},
  },
});
