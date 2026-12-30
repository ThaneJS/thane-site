---
title: Write end-to-end tests
heading: Write end-to-end tests for a Thane app
description: Playwright starts the production build, walks through it in three browsers, and checks the page, the address and the title.
group: Testing
order: 1620
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "The same Playwright or Cypress tests, with `thane serve --prod` where `vite preview` or `next start` was."
  vue: "The same Playwright or Cypress tests, with `thane serve --prod` where `vite preview` was."
  svelte: "The Playwright tests that `sv add playwright` sets up, with `thane serve --prod` as the command of `webServer`."
  solid: "The same Playwright or Cypress tests, with `thane serve --prod` as the server."
  angular: "What `ng e2e` runs. `thane serve --prod` is the server, and Playwright starts it."
related: [/docs/guide/testing, /docs/guide/routing, /docs/recipes/test-a-component, /docs/recipes/run-checks-in-ci]
---

An end-to-end test asks whether somebody can buy a tea. It opens the app that you would deploy, clicks what a customer clicks, and knows nothing about signals or components.

<Example id="end-to-end-tests" />

## How it works {#how-it-works}

Install Playwright with the browsers it drives:

```pm
add-dev @playwright/test @types/bun
exec playwright install
```

Its configuration names the server to start. `thane serve --prod` builds the app and serves it, and answers an address that is no file with `index.html`, as your host will:

```ts title="playwright.config.ts" unchecked="the configuration of another tool"
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:4312', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: 'thane serve --prod --port 4312',
    url: 'http://localhost:4312',
  },
});
```

One test follows the whole path, and two more open an address directly:

```ts title="e2e/BuyATea.spec.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { expect, test } from '@playwright/test';

test('a tea goes from the list into the basket', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Assam' }).click();
  await expect(page).toHaveURL('/teas/assam');
  await expect(page).toHaveTitle('Assam');

  await page.getByRole('button', { name: 'Add to the basket' }).click();
  await page.getByRole('link', { name: 'Basket (1)' }).click();
  await expect(page.getByText('1 in the basket, £4.50')).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Assam' })).toBeVisible();
});

test('a page opens from its address alone', async ({ page }) => {
  await page.goto('/teas/sencha');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sencha');
});

test('a tea there is not shows the page for that', async ({ page }) => {
  await page.goto('/teas/coffee');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No such page');
});
```

Add a script and run it. As a script, the command finds `thane` and `playwright` in the project:

```json title="package.json"
{
  "scripts": {
    "test:e2e": "playwright test"
  }
}
```

```pm
run test:e2e
```

The second and third test are short and catch a lot. Every visitor who follows a link from elsewhere arrives in the middle of the app, and a click on the home page never tests that.

## Variations {#variations}

### Leave the server running {#keep-the-server}

While you write tests, a build before each run is slow. With `reuseExistingServer: !process.env.CI` in `webServer`, Playwright takes the server that is there. Start it once in another terminal, and it builds again when you save a file.

### Without a real backend {#without-a-backend}

`page.route()` answers requests in the place of your server, so a test decides what came back and when. [Test loaded data](/docs/recipes/test-loaded-data) shows it, with a slow answer and a failed one.

### Against a deployed site {#against-a-deployment}

Leave `webServer` out and set `baseURL` to the address of a preview. The tests stay the same, and the host's fallback and headers are tested along with the app.

## Pitfalls {#pitfalls}

- **Do not wait for a time.** `expect(…).toBeVisible()` looks again until the text is there or the time is up. A `waitForTimeout(500)` is too long on your machine and too short on a busy one.
- **Do not select by a class or by a component's element.** The build shortens class names of a component's stylesheet and the names of host elements. Roles, labels and text stay as you wrote them.
- **`bun test` finds these files too.** It collects every `*.spec.ts` and Playwright's then fail to load. Give it the folder of your unit tests: `bun test src`.
- **Test the production build.** `thane dev` keeps class names, `console` calls and source maps that your users never get.
