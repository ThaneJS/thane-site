import { defineConfig } from '@playwright/test';

/** `bun run test:apps`: each spec builds and serves its own app */
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '../../.build/test-results/apps',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  // The tests of one file share a server, so a file stays in one worker
  fullyParallel: false,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: [['list']],
  use: {
    channel: 'chrome',
    locale: 'en-GB',
    // A trace holds the page at each step, which takes a page of 10,000 rows longer than the test
    trace: 'on-first-retry',
  },
});
