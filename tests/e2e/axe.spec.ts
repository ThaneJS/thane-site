import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** A page of each template, in both themes, by the rules of WCAG 2.2 at level AA */
const PAGES = [
  '/',
  '/docs',
  '/docs/guide/signals',
  '/docs/reference/when',
  '/errors/thane414',
  '/errors',
  '/benchmarks/js-framework-benchmark',
  '/compare/react',
  '/examples',
  '/examples/basic-store',
  '/agents',
  '/learn',
  '/learn/state/a-signal',
  '/playground',
  '/blog/a-page-for-every-error',
  '/search?q=signal',
  '/docs/project/releases',
];

for (const scheme of ['dark', 'light'] as const)
  for (const path of PAGES)
    test(`${path} in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (path === '/playground' || path.startsWith('/learn/')) await page.locator('.cm-content').waitFor();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        // The apps in a frame have tests of their own
        .exclude('iframe')
        .analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}: ${nodes
              .slice(0, 3)
              .map(
                ({ target, failureSummary }) =>
                  `${target.join(' ')} ${failureSummary?.split('\n').slice(1, 2).join('')}`,
              )
              .join(' | ')}`,
        ),
      ).toEqual([]);
    });
