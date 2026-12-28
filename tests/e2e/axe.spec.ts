import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { AxeResults } from 'axe-core';

const AXE = readFileSync(new URL('../../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
/** What axe finds on a page. The apps in a frame have tests of their own */
const faultsOf = async (page: Page): Promise<AxeResults['violations']> => {
  await page.evaluate(AXE);
  return page.evaluate(async () => {
    const { axe } = window as unknown as { axe: typeof import('axe-core') };
    const runOnly = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
    return (await axe.run({ exclude: ['iframe'] }, { runOnly, iframes: false })).violations;
  });
};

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
      if (path === '/playground' || path.startsWith('/learn/')) await page.locator('code-editor textarea').waitFor();
      const violations = await faultsOf(page);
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
