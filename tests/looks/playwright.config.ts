import { defineConfig } from '@playwright/test';
import base from '../e2e/playwright.config.js';

/**
 * `bun run test:looks`: how a page of each kind looks, beside how it looked the last time. The pictures are in
 * `.cache/looks/` and not in the repository, as each system draws letters in its own way.
 * `bun run test:looks --update-snapshots` makes them, and takes a new look as the right one.
 */
export default defineConfig({
  ...base,
  testDir: '.',
  outputDir: '../../.cache/test-results/looks',
  snapshotPathTemplate: '../../.cache/looks/{platform}/{arg}{ext}',
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' } },
  projects: base.projects!.filter(({ name }) => name === 'chrome'),
});
