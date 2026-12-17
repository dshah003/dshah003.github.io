import { defineConfig, devices } from '@playwright/test';

// Smoke tests run against the production build (`astro preview`), because the
// Content-Security-Policy and the analytics script exist only in production output.
const port = 4329;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    // --ignore-lock keeps preview in the foreground (Astro backgrounds it when it detects an AI agent),
    // and 127.0.0.1 keeps the test server off the LAN (the project config listens on all addresses).
    command: `npx astro preview --ignore-lock --host 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
