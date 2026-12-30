---
title: Test a component
heading: Test a component in Thane
description: Put the component on a small page of its own, built like your app, and let Playwright type into it and read what a user would see.
group: Testing
order: 1610
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`render` and `screen` from Testing Library in jsdom, or `mount` of Playwright's component testing."
  vue: "`mount` from `@vue/test-utils`, with `wrapper.setProps` and `wrapper.emitted`."
  svelte: "`render` from `@testing-library/svelte`, or `mount` in a Vitest browser test."
  solid: "`render` from `@solidjs/testing-library`."
  angular: "`TestBed.createComponent` and `fixture.detectChanges`, or a component harness."
related: [/docs/guide/testing, /docs/recipes/test-state, /docs/recipes/end-to-end-tests, /docs/recipes/run-checks-in-ci]
---

What a component is made of only exists after a build, so there is no `render()` that a unit test could call. The way that works is a stage: a parent written for the test, which passes the props and shows what comes back. Thane builds it as it builds your app, and a real browser uses it.

<Example id="test-a-component" />

Type `0` into the field, or 12. The stage shows what the parent was told, and that line is what a test reads.

## How it works {#how-it-works}

**One entry holds the stages.** It lives in `src`, so the type check reads it, and it is never part of the app because `main.ts` does not import it. The address picks the component:

```ts title="src/testing/stages.ts" unchecked="a part of a test: it imports files of the reader's app"
import { mount } from 'thane';
import { Basket } from '../app/components/Basket.js';
import { QuantityFieldStage } from './components/QuantityFieldStage.js';

const stages = { basket: Basket, 'quantity-field': QuantityFieldStage };

// http://localhost:4300/?stage=basket
mount(stages[new URLSearchParams(location.search).get('stage') as keyof typeof stages]);
```

`Basket` has no props, so it stands there itself. A component with props gets a stage like the one in the example.

**Playwright builds and serves it.** `thane serve` with `--entry` makes a site of the stages, in a folder that is not `dist`:

```pm
add-dev @playwright/test @types/bun
exec playwright install chromium
```

```ts title="playwright.config.ts" unchecked="the configuration of another tool"
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:4300' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    command: 'thane serve --entry ./src/testing/stages.ts --out ./.thane/stages --port 4300',
    url: 'http://localhost:4300',
    reuseExistingServer: !process.env.CI,
  },
});
```

**The test does what a person does.** It finds the field by its label, types, leaves, and looks:

```ts title="tests/QuantityField.spec.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/?stage=quantity-field'));

test('tells its parent a number, and keeps what is not one', async ({ page }) => {
  const field = page.getByLabel('Assam');
  await expect(field).toHaveValue('2');

  await field.fill('0');
  await field.blur();
  await expect(page.getByText('A number from 1 to 99')).toBeVisible();
  await expect(page.locator('output')).toHaveText('2');

  await field.fill('12');
  await field.blur();
  await expect(page.locator('output')).toHaveText('12');
});

test('follows its parent', async ({ page }) => {
  await page.getByRole('button', { name: 'Set 5 from the parent' }).click();
  await expect(page.getByLabel('Assam')).toHaveValue('5');
});
```

Run it with `bun run test:ui`, for a script `"test:ui": "playwright test"` in `package.json`. As a script it finds `thane` in the project.

## Variations {#variations}

### Look at a stage while you work on it {#look-at-a-stage}

The same entry is a workbench. This opens it with hot updates, beside the app or instead of it:

```sh
bunx thane dev --entry ./src/testing/stages.ts --out ./.thane/stages --port 4300
```

### Check the stages as well {#check-the-stages}

`thane check` reads types in all of `src`, but its rules only in the files that the entry imports. Give the stages a run of their own:

```sh
bunx thane check --entry ./src/testing/stages.ts
```

## Pitfalls {#pitfalls}

- **An entry outside `src` is not type-checked** with the `tsconfig.json` of a new project, and the build stops with `THANE203`. Keep the stages in `src`, or add their folder to `include`.
- **Select by role and label.** The build shortens the names of host elements, so `quantity-field` is not in a production page. The text and the roles are.
- **A stage is not a mock.** It should do as little as the real parent would. When it grows logic, the test is about the stage.
- **jsdom has not been tried.** Thane's own suite runs in Chromium, Firefox and WebKit, and no test of it uses an imitation of the DOM.

## Accessibility {#accessibility}

`getByRole` and `getByLabel` find what assistive technology finds. A test that cannot reach your button that way has found something to fix in the component. The field here also has `aria-invalid`, and its message is a `role="status"`.
