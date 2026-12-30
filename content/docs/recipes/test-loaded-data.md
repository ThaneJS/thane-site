---
title: Test code that loads data
heading: Test loaded data in Thane
description: Hold a server's answer back, let it fail, or let it arrive too late, and check what the page shows each time.
group: Testing
order: 1630
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`waitFor` and `findBy…` from Testing Library with Mock Service Worker, or a `QueryClient` made for the test."
  vue: "`flushPromises` from `@vue/test-utils`, with `vi.mock` or Mock Service Worker."
  svelte: "A `load` function called with a fake `fetch`, and `page.route` for the rest."
  solid: "`createResource` under a `Suspense` in the test, with `findBy…` queries."
  angular: "`HttpTestingController`, with `expectOne` and `flush`."
related: [/docs/guide/loading-data, /docs/guide/testing, /docs/recipes/end-to-end-tests, /docs/reference/computed]
---

Most of a screen that loads something is about the times when the data is not there. Your own server answers fast and rarely fails, so those states are seen by users first. In a test you are the server, and can take your time.

<Example id="test-loaded-data" />

Type `down` to see it fail, and `x` to find nothing.

## How it works {#how-it-works}

### The request is a function of its own {#the-request}

It takes the text and an abort signal, returns the teas, and throws when the answer is not a good one. It knows nothing of Thane:

<Example id="test-loaded-data-api" codeOnly />

### The function gets unit tests {#unit-tests}

`spyOn` stands in for `fetch`, so the address and the failure are tested without a network:

```ts title="src/app/services/Teas.test.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { afterEach, expect, spyOn, test } from 'bun:test';
import { searchTeas } from './Teas.js';

const fetching = spyOn(globalThis, 'fetch');
afterEach(() => void fetching.mockReset());

test('the text is encoded into the address', async () => {
  fetching.mockResolvedValue(Response.json([{ id: 'lemon', name: 'Lemon & ginger' }]));
  const { signal } = new AbortController();
  expect(await searchTeas('lemon & ginger', signal)).toHaveLength(1);
  expect(fetching).toHaveBeenCalledWith('/api/teas?q=lemon%20%26%20ginger', { signal });
});

test('an answer that is not ok is an error', async () => {
  fetching.mockResolvedValue(new Response('', { status: 503 }));
  await expect(searchTeas('', new AbortController().signal)).rejects.toThrow('503');
});
```

### The states are tested in a browser {#states}

`page.route()` of Playwright catches the request before it leaves. The handler answers when the test says so, which makes the loading state something you can look at:

```ts title="tests/TeaSearch.spec.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { expect, test, type Route } from '@playwright/test';

const teas = [
  { id: 'assam', name: 'Assam' },
  { id: 'sencha', name: 'Sencha' },
];
const answer = (route: Route) => {
  const text = new URL(route.request().url()).searchParams.get('q')!.toLowerCase();
  return route.fulfill({ json: teas.filter((tea) => tea.name.toLowerCase().includes(text)) });
};

test('says that it loads, and then lists the teas', async ({ page }) => {
  // The answer waits until the test has seen the loading state
  const { promise: seen, resolve } = Promise.withResolvers<void>();
  await page.route('/api/teas*', async (route) => {
    await seen;
    await answer(route);
  });
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Loading the teas');
  resolve();
  await expect(page.getByRole('listitem')).toHaveText(['Assam', 'Sencha']);
});

test('a failure can be tried again', async ({ page }) => {
  await page.route('/api/teas*', (route) => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('503');
  await page.route('/api/teas*', answer);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);
});
```

## Variations {#variations}

### An older answer that arrives last {#late-answer}

Somebody types `a`, and then the rest of `sencha`. If the first request is the slower one, its answer must not replace the second. An [async computed](/docs/guide/loading-data) cancels the first, and this test holds it to that:

```ts title="tests/TeaSearch.spec.ts" unchecked="a part of a test file: teas and answer are declared above it"
test('an older answer that arrives late changes nothing', async ({ page }) => {
  const { promise: later, resolve } = Promise.withResolvers<void>();
  await page.route('/api/teas*', async (route) => {
    if (route.request().url().endsWith('q=a')) await later;
    await answer(route).catch(() => {}); // the app has cancelled the slow request
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await page.getByLabel('Search').fill('a');
  await page.getByLabel('Search').fill('sencha');
  await expect(page.getByRole('listitem')).toHaveText(['Sencha']);
  resolve();
  await expect(page.getByRole('listitem')).toHaveText(['Sencha']);
});
```

### Data that a page loads {#page-data}

The `load` function of a [page](/docs/guide/routing) is tested the same way. Hold the answer back and check what the route shows meanwhile, then fail it and look for the `error` page.

## Pitfalls {#pitfalls}

- **A store with a `computed(async …)` cannot be imported by a unit test.** The build compiles that function, and uncompiled it stops with an error that says so. This is the reason for a file with the request alone.
- **Set the route up before `page.goto()`.** The component loads as soon as it is there, and a handler added later has missed the request.
- **Answer every request of the page.** One that nobody catches goes to `thane serve`. It takes `/api/teas` for a page of the app and sends `index.html`, so the test fails on JSON that begins with `<`.

## Accessibility {#accessibility}

The tests find the states through their roles, `status` and `alert`. Those are also how a screen reader hears of them. While newer teas are on their way the old ones are still shown, and `aria-busy` on the list says so.
