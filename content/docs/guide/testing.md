---
title: Testing
heading: Testing an app
description: "What to test where: the build's own check, state in a unit test, components and pages in a real browser. Thane has no test runner, and says so here."
group: Quality and shipping
order: 260
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [unit test, bun test, vitest, jest, playwright, cypress, testing library, jsdom]
comingFrom:
  react: "Vitest for functions. React Testing Library has no counterpart, as a component needs a build and a browser."
  vue: "Vitest for functions. There is no `mount()` of Vue Test Utils, so components are tested in a browser."
  svelte: "Vitest for functions. For components, Playwright takes the place of `@testing-library/svelte`."
  solid: "Vitest for functions. For components, Playwright takes the place of `@solidjs/testing-library`."
  angular: "There is no `TestBed`. State is tested as plain functions, and components in a browser."
do:
  - "Keep rules and state in a store, where a test can import them."
  - "Put requests into functions of their own, so that a test can answer them."
  - "Find elements by role, label and text, as a person does."
  - "Run `bun test src`, with the folder, and keep browser tests elsewhere."
dont:
  - "Import a component into a unit test. It throws without the build."
  - "Set up `jsdom`: there is no uncompiled component to put in it."
  - "Look for elements by the classes that a build makes, such as `._parking-meter`."
  - "Test that a signal updates the page. That is Thane's part."
related: [/docs/recipes/test-state, /docs/recipes/test-a-component, /docs/recipes/end-to-end-tests, /docs/recipes/test-loaded-data, /docs/recipes/run-checks-in-ci]
---

Thane has no test runner of its own, and no library to test components with. You need neither for most of an app. State is made of plain functions, which any runner can call, and the rest is a web page, which a browser can use.

This parking meter is tested on this page in three ways:

<Example id="testing" />

## Three layers {#three-layers}

| Layer | What it finds | With |
| --- | --- | --- |
| The check | Types that do not fit, a value that would not follow its signal, a dead link | `thane check` |
| State | Rules that are wrong: prices, limits, filters | `bun test`, or another runner |
| The page | A button that does nothing, a message that never shows | Playwright, or another tool that drives a browser |

The first costs nothing to write, and takes over part of what tests are for elsewhere. A test that a counter's text changes after a click is one you can leave out.

## State {#state}

The meter's prices are in a store, `stores/Parking.ts`. A test imports it as any code does:

```ts title="src/stores/Parking.test.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { beforeEach, expect, test } from 'bun:test';
import { cents, hours, paidUntil, pay } from './Parking.js';

beforeEach(() => {
  hours(1);
  paidUntil('');
});

test('the third hour costs half', () => {
  hours(3);
  expect(cents()).toBe(450);
});

test('more than ten euros is refused', async () => {
  hours(10);
  expect(await pay()).toBe(false);
  expect(pay.error()?.message).toBe('This machine takes 10 euros at most.');
  expect(paidUntil()).toBe('');
});
```

```sh
bun test src
```

Three things make this short. A write is there on the next line, so there is nothing to wait for. An action can be awaited and says whether it worked. And a store is a module, which is why `beforeEach` puts it back.

The third is also the risk. Two tests in one file share the store, and one that forgets to put it back breaks its neighbour. [Test state](/docs/recipes/test-state) has more, such as how to replace a request.

## Components {#components}

`html` and `defineComponent()` are instructions to the build. In a test runner nobody has carried them out, so importing a component throws `defineComponent() ran uncompiled`. An async computed throws as well when it is read.

A component is therefore tested where it runs, in a page. Write a small entry that mounts it with props, serve that with `thane serve --entry`, and let a browser use it. [Test a component](/docs/recipes/test-a-component) has the files for it.

Before you do, look at what the test would be about. If it is a rule, move the rule to a store or a function and test it there. What is left for the browser is how the component looks, how it takes the keyboard, and what it says.

## The whole app {#whole-app}

A browser test opens the app that you will publish and does what a visitor does:

```ts title="e2e/ParkingMeter.spec.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { expect, test } from '@playwright/test';

test('pays for three hours', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'More' }).dblclick();
  await page.getByRole('button', { name: 'Pay €4.50' }).click();
  await expect(page.getByRole('status')).toHaveText('Paid until 12:00');
});
```

`thane serve --prod` is the server for it, and Playwright can start that itself: [End-to-end tests](/docs/recipes/end-to-end-tests) has the configuration. Use the production build. It strips the calls of `console` and shortens names, and a test should see what your visitors get.

The search goes by role and text on purpose. It survives a new layout, and it fails when a button has lost its name, which is a defect too.

A few such tests go a long way: the path that earns money, the login, and one address opened directly. For slow and failed requests, [answer them in the test](/docs/recipes/test-loaded-data).

## In CI {#ci}

Run the layers from fast to slow: `thane check`, then the unit tests, then the browser. A type error is then reported in seconds, before a browser has been installed. [Run checks in CI](/docs/recipes/run-checks-in-ci) is a workflow to copy.

Thane's own tests are arranged like this. Its functions are run by `bun test ./src`, and its example apps are built and used in Chromium, Firefox and WebKit by Playwright.

## Common mistakes {#common-mistakes}

**`bun test` without a folder.** It also collects files called `*.spec.ts`. Those are Playwright's, and stop with "Playwright Test did not expect test() to be called here". Name the folder.

**A test file that does not pass the check.** `thane check` reads all of `src`, tests included, and does not know `bun:test`. Install `@types/bun` and add it to `types` in `tsconfig.json`, or keep the tests outside `src`.

**Waiting for a number of milliseconds.** Playwright's `expect` waits until the text is there. A pause is either too short on a slow machine or a waste on a fast one.

## Limits {#limits}

- **No component in a unit test,** with `jsdom` or without it.
- **No async computed in a unit test.** Test the function that makes the request, and the states in a browser.
- **No coverage of templates.** A runner counts the lines of stores and functions, and knows nothing about markup.
