import { expect, test } from '@playwright/test';

/** A page of each template, in both themes, on a phone, a tablet and a wide window */
const PAGES: Record<string, string> = {
  home: '/',
  docs: '/docs',
  guide: '/docs/guide/signals',
  reference: '/docs/reference/when',
  error: '/errors/thane414',
  errors: '/errors',
  benchmark: '/benchmarks/js-framework-benchmark',
  comparison: '/compare/react',
  examples: '/examples',
  app: '/examples/basic-store',
  agents: '/agents',
  learn: '/learn',
  lesson: '/learn/state/a-signal',
  playground: '/playground',
  post: '/blog/a-page-for-every-error',
  search: '/search?q=signal',
  missing: '/docs/guide/nothing-here',
};
const WIDTHS = { phone: 390, tablet: 820, wide: 1440 };

for (const scheme of ['dark', 'light'] as const)
  for (const [width, pixels] of Object.entries(WIDTHS))
    for (const [name, path] of Object.entries(PAGES))
      test(`${name}, ${width}, ${scheme}`, async ({ page }) => {
        await page.setViewportSize({ width: pixels, height: 1000 });
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const tool = name === 'playground' || name === 'lesson';
        if (tool) {
          await page.locator('code-editor textarea').waitFor({ state: 'attached' });
          await page.locator('.stage .note').first().waitFor({ state: 'hidden', timeout: 20_000 });
        }
        // Its first example loads a list, which is in view from a tablet's width on
        if (name === 'comparison' && width !== 'phone') await page.getByText('5 packets').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        // The part that a reader sees first, and not the whole of a long page: parts further down start as one gets there
        await expect(page).toHaveScreenshot(`${name}-${width}-${scheme}.png`, {
          mask: [page.locator('.status, .window-status')],
        });
      });
