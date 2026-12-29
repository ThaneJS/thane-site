import { expect, test } from '@playwright/test';

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, heading, text] of [
    ['/', 'If it builds, it updates.', 'Start the tutorial'],
    ['/docs/guide/signals', 'signals', 'signal('],
    ['/errors/thane414', 'THANE414', 'fix:'],
    ['/docs/reference/when', 'when', 'Fragment'],
    ['/learn/state/a-signal', 'Let a value change', 'What you know now'],
  ] as const) {
    test(`${path} can be read`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
      await expect(page.locator('main')).toContainText(text);
    });
  }
});

test('from the home page to a guide, and back', async ({ page }) => {
  const loads: string[] = [];
  page.on('request', (request) => request.isNavigationRequest() && loads.push(request.url()));
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
  await expect(page).toHaveURL(/\/docs$/);
  await page.locator('main').getByRole('link', { name: 'Signals', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('State with signals');
  await expect(page).toHaveTitle(/signals/i);
  await page.goBack();
  await expect(page).toHaveURL(/\/docs$/);
  // Frames are requests of their own; the site itself was loaded once
  expect(loads.filter((url) => !/\/(x|apps)\//.test(url))).toHaveLength(1);
});

test('a list of pages that did not arrive is asked for again', async ({ page }) => {
  let asked = 0;
  await page.route('**/_content/nav.json', (route) =>
    ++asked === 1 ? route.fulfill({ status: 404, body: 'Not Found' }) : route.continue(),
  );
  await page.goto('/');
  await expect.poll(() => asked).toBe(1);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
  await expect(page.getByRole('link', { name: 'Signals', exact: true }).first()).toBeVisible();
  expect(asked).toBe(2);
});

test('what is pressed before its script is there still counts', async ({ page }) => {
  await page.route(/code-window/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto('/examples/snippets/counter');
  const button = page.getByRole('button', { name: /^Clicked/ }).first();
  await button.click();
  await button.click();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveText('Clicked 3 times');
});

test('the script that Cloudflare counts visits with finds its settings', async ({ page }) => {
  const address = 'https://static.cloudflareinsights.com/beacon.min.js/v1';
  await page.route(address, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: "document.documentElement.dataset.found = document.querySelector('script[data-cf-beacon]')?.dataset.cfBeacon ?? 'no settings';",
    }),
  );
  await page.route('**/community', async (route) => {
    const response = await route.fetch();
    const tag = `<script type="module" crossorigin src="${address}" data-cf-beacon="its settings"></script>`;
    await route.fulfill({ response, body: (await response.text()).replace('</body>', `${tag}</body>`) });
  });
  await page.goto('/community');
  await expect(page.locator('html')).toHaveAttribute('data-found', 'its settings');
});

test('a page with long lines of code opens from a page that is scrolled down', async ({ page }) => {
  await page.goto('/docs');
  await page.evaluate(() => scrollTo(0, 900));
  await page.locator('main').getByRole('link', { name: 'Signals', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('State with signals');
  // WebKit crashed a moment later, in the fade between the two
  await page.waitForTimeout(500);
  expect(await page.title()).toMatch(/signals/i);
});

test('the search finds a page by keys alone', async ({ page }) => {
  await page.goto('/docs');
  await page.keyboard.press('Control+k');
  const field = page.getByRole('combobox');
  await expect(field).toBeFocused();
  await field.fill('useState');
  await expect(page.locator('#search-results a').first()).toBeVisible();
  await field.fill('THANE414');
  await expect(page.locator('#search-results a').first()).toHaveAttribute('href', '/errors/thane414');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/errors\/thane414$/);
});

test('the theme is kept', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/docs/guide/signals');
  const background = (): Promise<string> =>
    page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const dark = await background();
  const button = page.locator('header.bar button[title]').first();
  for (let press = 0; press < 3 && (await background()) === dark; press++) await button.click();
  const light = await background();
  expect(light).not.toBe(dark);
  await page.reload();
  expect(await background()).toBe(light);
});

test('the package manager that is chosen stays chosen', async ({ page }) => {
  await page.goto('/docs/start/installation');
  const pnpm = page.getByRole('button', { name: 'pnpm' }).first();
  await pnpm.click();
  await expect(pnpm).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('pre[data-pm="pnpm"]').first()).toBeVisible();
  await page.goto('/docs/start/quick-start');
  await expect(page.getByRole('button', { name: 'pnpm' }).first()).toHaveAttribute('aria-pressed', 'true');
});

test('an example runs, and its code is copied', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/examples/snippets/counter');
  const example = page.locator('.code-window').first();
  const button = example.getByRole('button', { name: /^Clicked/ });
  await button.click();
  await button.click();
  await expect(button).toHaveText('Clicked 2 times');
  await example
    .getByRole('button', { name: /^copy(?! link)/i })
    .first()
    .click();
  await expect(example.getByRole('status').filter({ hasText: 'Copied' }).first()).toBeAttached();
  if (browserName === 'chromium')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('import { computed, defineComponent');
});

test('an example opens in the playground', async ({ page }) => {
  await page.goto('/examples/snippets/counter');
  await page
    .getByRole('link', { name: /open in/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/playground\?example=counter/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('counter');
});

test('an address that nothing has says what is near', async ({ page }) => {
  const answer = await page.goto('/docs/guide/signal');
  expect(answer?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(
    page
      .locator('main')
      .getByRole('link', { name: /signals/i })
      .first(),
  ).toBeVisible();
});

test('a page as Markdown, and the rules of the host', async ({ request }) => {
  const markdown = await request.get('/docs/guide/signals.md');
  expect(markdown.headers()['content-type']).toContain('text/markdown');
  expect(await markdown.text()).toContain('# ');
  const page = await request.get('/docs/guide/signals');
  expect(page.headers()['content-type']).toContain('text/html');
  // `/AGENTS.md` is the guide, and `/agents.md` the Markdown of the page about agents
  const guide = await request.get('/AGENTS.md');
  expect(guide.headers()['content-type']).toContain('text/markdown');
  const text = await guide.text();
  expect(text).toBe(await (await request.get('/llms-small.txt')).text());
  expect(text).not.toBe(await (await request.get('/agents.md')).text());
  for (const path of ['/', '/docs/guide/signals', '/preview', '/nothing-here', '/example.css'])
    expect((await request.get(path)).headers()['content-security-policy'], path).toBeTruthy();
  const moved = await request.get('/tutorial', { maxRedirects: 0 });
  expect([moved.status(), moved.headers()['location']]).toEqual([301, '/learn']);
});

test('the first Tab leads past the menu', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari moves to links with Option and Tab');
  await page.goto('/docs/guide/signals');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('a wide page is not wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [
    '/',
    '/docs/guide/signals',
    '/errors/thane414',
    '/benchmarks/js-framework-benchmark',
    '/compare/react',
    '/docs/reference/cli',
  ]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});

test('the home page is not wider than a phone when a link leads to it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/docs');
  await page.getByRole('banner').getByRole('link', { name: /home/i }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('If it builds, it updates.');
  await expect(page.locator('.hero-code .window')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the code on the home page is read without scrolling', async ({ page }) => {
  await page.goto('/');
  const code = page.locator('.hero-code .window pre:not([hidden])').first();
  await expect(code).toBeVisible();
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await code.evaluate((one) => one.scrollWidth - one.clientWidth), `at ${width}`).toBeLessThanOrEqual(0);
  }
  // No line is broken where there is room for it
  await page.setViewportSize({ width: 1280, height: 800 });
  const heights = await code
    .locator('.line')
    .evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
  expect(new Set(heights.map(Math.round)).size).toBe(1);
});

test('the hosted store comes back after a reload', async ({ page }) => {
  await page.goto('/apps/basic-store/');
  await page.getByRole('link', { name: 'Espresso cup' }).first().click();
  await expect(page).toHaveURL(/\/products\/espresso-cup$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Espresso cup' }).first()).toBeVisible();
});

test('nothing goes wrong on a page of each kind', async ({ page }) => {
  const wrong: string[] = [];
  page.on('pageerror', (error) => wrong.push(`${page.url()} ${error}`));
  page.on('console', (message) => message.type() === 'error' && wrong.push(`${page.url()} ${message.text()}`));
  for (const path of [
    '/',
    '/docs',
    '/docs/guide/lists',
    '/docs/recipes/modal',
    '/docs/reference/computed',
    '/errors',
    '/errors/thane417',
    '/benchmarks',
    '/benchmarks/agents',
    '/compare/react',
    '/agents',
    '/examples',
    '/examples/advanced-store',
    '/blog',
    '/learn',
    '/community',
    '/search?q=route',
  ]) {
    await page.goto(path);
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(150);
    // WebKit calls it an error when a page is left while it still loads something
    await page.waitForLoadState('networkidle');
  }
  expect(wrong).toEqual([]);
});
