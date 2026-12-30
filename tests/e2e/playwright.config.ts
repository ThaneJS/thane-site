import { defineConfig, devices } from '@playwright/test';

/** `bun run test:e2e`: the built site in `dist/`, served with the headers a host sends */
const PORT = Number(process.env['PORT'] ?? 4330);
export default defineConfig({
  testDir: '.',
  outputDir: '../../.cache/test-results/e2e',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  // The playground's compiler takes a core and 120 MB for each page
  workers: process.env['CI'] ? 2 : 6,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, locale: 'en-GB', trace: 'on-first-retry' },
  webServer: { command: `bun scripts/serve.ts --port ${PORT}`, cwd: '../..', port: PORT, reuseExistingServer: false },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'firefox', use: devices['Desktop Firefox'], testIgnore: '**/axe.spec.ts' },
    { name: 'webkit', use: devices['Desktop Safari'], testIgnore: '**/axe.spec.ts' },
  ],
});
