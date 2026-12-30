---
title: Test a store and its rules
heading: Test state in Thane
description: A store is plain TypeScript, so a unit test imports it, calls its functions and reads its signals. No browser and no plugin.
group: Testing
order: 1600
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`renderHook` from Testing Library, or a test of a reducer. A store in Thane needs no component around it."
  vue: "A test of a Pinia store, with `setActivePinia(createPinia())` before each one."
  svelte: "A test of a `.svelte.ts` module, with `flushSync` after a change to `$state`."
  solid: "A test inside `createRoot`, with Vitest and `vite-plugin-solid`."
  angular: "A service from `TestBed.inject()`, read through its signals."
related: [/docs/guide/testing, /docs/guide/shared-state, /docs/recipes/test-loaded-data, /docs/recipes/run-checks-in-ci]
---

`stores/Basket.ts` holds the rules of a basket: the same tea twice is one line of two, and the total follows the lines. Those rules are worth a test, and a test of them needs none of the page.

<Example id="test-state" />

## How it works {#how-it-works}

Signals, computeds and effects are functions of the `thane` package. They run in any JavaScript runtime, and the test runner that comes with Bun is enough. The test file sits beside the store:

```ts title="src/app/stores/Basket.test.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { beforeEach, expect, test } from 'bun:test';
import { add, clear, lines, total } from './Basket.js';

const assam = { id: 'assam', name: 'Assam', pence: 450 };
const sencha = { id: 'sencha', name: 'Sencha', pence: 620 };

// The store is one module for the whole file, so each test starts it again
beforeEach(clear);

test('a tea that is added twice is one line of two', () => {
  add(assam);
  add(assam);
  expect(lines()).toEqual([{ ...assam, quantity: 2 }]);
});

test('the total follows the lines', () => {
  add(assam);
  add(sencha);
  expect(total()).toBe(1070);
  clear();
  expect(total()).toBe(0);
});
```

```sh
bun test src
```

The folder is named because `bun test` alone also collects files called `*.spec.ts`, and those are often Playwright's.

A write is there on the next line. `total()` works itself out when it is read, so there is nothing to flush and nothing to wait for.

`thane check` reads the test files too, as they are in `src`. It has to know the types of `bun:test`:

```pm
add-dev @types/bun
```

```json title="tsconfig.json"
{
  "extends": "thane/tsconfig.json",
  "compilerOptions": { "types": ["bun"] }
}
```

## Variations {#variations}

### An action {#an-action}

This store has an `action()`. The request is in a file of its own, and a form calls the action:

<Example id="test-state-action" />

The call of an action returns a promise of `true` or `false`, which is what the test waits for:

```ts title="src/app/stores/Profile.test.ts" unchecked="a test file: it runs under a test runner and not in the page"
import { expect, test } from 'bun:test';
import { save, savedName } from './Profile.js';

test('a name is saved', async () => {
  const saving = save('Ada ');
  expect(save.pending()).toBe(true);
  expect(await saving).toBe(true);
  expect(savedName()).toBe('Ada');
});

test('an empty name is refused, and the error is kept', async () => {
  expect(await save('')).toBe(false);
  expect(save.error()?.message).toBe('A name is needed');
});
```

### Another test runner {#another-runner}

Nothing in a store asks for Bun. A runner that understands TypeScript and finds `./Basket.js` in `stores/Basket.ts` can run the same test with its own import line.

## Pitfalls {#pitfalls}

- **A test must not import a component.** `defineComponent()`, `html` and `css` are taken out by the build, and a test runner sees them as they were written. Importing a component file stops with `defineComponent() ran uncompiled`. Rules worth a unit test belong in a store or a helper, and [the component gets a browser](/docs/recipes/test-a-component).
- **The same goes for `computed(async …)`.** The build compiles it, so a store that holds one is tested through [the function that makes the request](/docs/recipes/test-loaded-data).
- **State stays from one test to the next.** A store is a module, and a module is loaded once for a file. Give it a function that starts it again, as `clear` does here, and call it before each test.
