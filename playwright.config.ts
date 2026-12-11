import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5174';
const apiURL = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:4100';
const e2eClientUrl = new URL(baseURL);
const e2eApiUrl = new URL(apiURL);
const e2eClientPort = e2eClientUrl.port || '5174';
const e2eApiPort = e2eApiUrl.port || '4100';

export default defineConfig({
  testDir: './tests/e2e/specs',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  ...(process.env.PLAYWRIGHT_SKIP_WEBSERVER
    ? {}
    : {
        webServer: [
          {
            command: `"${process.execPath}" node_modules/tsx/dist/cli.mjs scripts/start-e2e-server.ts`,
            url: `${apiURL}/api/health`,
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              ...process.env,
              E2E_API_PORT: e2eApiPort,
              PLAYWRIGHT_BASE_URL: baseURL,
            },
          },
          {
            command: `"${process.execPath}" node_modules/vite/bin/vite.js --host ${e2eClientUrl.hostname} --port ${e2eClientPort} --strictPort`,
            url: baseURL,
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              ...process.env,
              VITE_API_TARGET: apiURL,
            },
          },
        ],
      }),
});
