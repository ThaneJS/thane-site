---
title: Hide a feature behind a flag
heading: Feature flags in Thane
description: Release code before its feature is ready. A signal switches it while the app runs, and a constant of the build leaves it out altogether.
group: App concerns
order: 2090
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "A provider with a `useFlag` hook, such as the SDK of LaunchDarkly."
  vue: "A composable or a store with the flags, and `v-if`."
  svelte: "A module with the flags in `$state`, and `{#if}`."
  solid: "A context with the flags, and `<Show>`."
  angular: "A service with a signal for each flag, and `@if`."
related: [/docs/recipes/environment-variables, /docs/guide/conditionals, /docs/guide/shared-state, /docs/recipes/load-code-on-demand]
---

The new totals are finished, and the shop owner wants to see them before everybody does. Two switches exist for that. One is thrown while the app runs, and the other when it is built.

<Example id="feature-flags" />

## How it works {#how-it-works}

**All flags are one signal.** `flags` is an object with a name for each, and its first value says what holds until the server has answered. A misspelt name is a type error, because `Flag` is made from the object.

**A template chooses with `when()`.** `when(flags().giftWrap, GiftWrap())` puts the component in when the flag is on, and takes it away with its state when it goes off. With a third argument there is something in its place, as with the totals.

**The server decides.** Load the flags of this user at the start, and write them over the first values:

```ts title="src/main.ts" unchecked="it asks the reader's own server"
import { mount } from 'thane';
import { Shop } from './app/components/Shop.js';
import { flags } from './app/stores/Flags.js';

const response = await fetch('/api/flags').catch(() => undefined);
if (response?.ok) flags({ ...flags(), ...(await response.json()) });
mount(Shop);
```

This waits for the answer before anything is shown. If you mount first instead, the page starts with the old feature and changes a moment later, which people notice.

## Variations {#variations}

### Leave the code out of the build {#out-of-the-build}

A feature that must not be found in the script needs a constant of the build:

```json title="thane.config.json"
{
  "define": { "__NEW_CHECKOUT__": "false" }
}
```

```ts title="src/globals.d.ts" unchecked="a declaration for a constant of the reader's own config file"
declare const __NEW_CHECKOUT__: boolean;
```

The build puts `false` into the code, and what stands behind an `if (false)` is dropped. That works for an `import()`:

```ts unchecked="a part of a handler, with a constant of the reader's own config file"
const openCheckout = async () => {
  if (__NEW_CHECKOUT__) {
    const { startCheckout } = await import('./services/NewCheckout.js');
    startCheckout();
  }
};
```

With `false`, neither the line nor the file is in the output. In a template it is different. `when(__NEW_CHECKOUT__, …)` shows nothing and leaves the component in the script.

### A flag for one test {#for-a-test}

Read an override from the address, for people who know of it: `new URLSearchParams(location.search).has('gift-wrap')`. It is handy in [end-to-end tests](/docs/recipes/end-to-end-tests), which can then try both sides.

### Large features {#large-features}

A flag for a whole page is a [guard](/docs/recipes/guards-and-redirects) on its route: `canEnter: () => flags().newTotals`. The script of the page is not fetched while the flag is off.

## Pitfalls {#pitfalls}

- **A flag hides, and does not protect.** Its code can be read by everyone who downloads the script. The server has to refuse what is not released.
- **Old flags stay.** Each one doubles the number of apps you have. Write the date of removal beside the flag, and delete the losing side with it.
- **Do not switch under somebody's hands.** A form that changes its fields while it is filled in is a fault to its user. Load the flags once at the start, and leave them alone until the next visit.

## Accessibility {#accessibility}

Test both sides with a keyboard. A feature that appears moves what is below it, so do not let the focus fall into nothing when the element that has it is taken away.
