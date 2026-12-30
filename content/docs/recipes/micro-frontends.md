---
title: Build a page from several apps
heading: Micro-frontends with Thane
description: Two teams, two builds, one page. What each part exports, how the parts talk, and why their component names have to be kept apart.
group: Working with other code
order: 1930
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "Module Federation, or a `mount` function that each part exports."
  vue: "Module Federation, or `createApp` in each part."
  svelte: "A part that exports a function around `mount` and `unmount`."
  solid: "A part that exports a function around `render`, which returns its end."
  angular: "Native Federation, or `createApplication` in each part."
related: [/docs/recipes/embed-in-a-page, /docs/recipes/custom-elements, /docs/recipes/publish-a-component-library, /docs/recipes/custom-events]
---

The menu belongs to one team and the orders to another, and each wants to release without asking. Thane has no feature for that. An app is a script, though, and a page can load two.

<Example id="micro-frontends" codeOnly />

```html title="index.html"
<div id="menu"></div>
<main id="orders"></main>

<script type="module">
  import { start as startMenu } from '/menu/index.js';
  import { start as startOrders } from '/orders/index.js';

  startMenu(document.getElementById('menu'));
  startOrders(document.getElementById('orders'), { customer: 'Ada' });
</script>
```

## How it works {#how-it-works}

**Each part is a project.** Its entry exports a function instead of mounting at once, and the build keeps what an entry exports:

```sh
bunx thane build --prod --entry ./src/index.ts --no-hash-file-names
```

The script is `dist/index.js`, under the same address after every release.

**The interface is plain.** An element and an object go in, a function that ends the part comes out. Neither side can tell which framework the other uses, or which version of Thane.

**Parts talk through events.** The menu says `document.dispatchEvent(new CustomEvent('shop:ordered'))`, and the orders listen. A signal cannot be shared this way. Each script has its own copy of Thane, and a computed of one copy does not follow a signal of the other.

**Component names are kept.** This is the part that goes wrong silently. A production build shortens `order-list` to something like `a-a`, and uses it for the class that scopes the styles. The other team's build starts counting at `a-a` too. On one page, the menu's styles then apply to the orders.

A name that stands in the code as text is not shortened, and `services/KeptNames.ts` is that text. List every component of the part that has styles. The names of two parts have to differ, so a prefix for each team is worth agreeing on.

## Variations {#variations}

### The page is a Thane app {#a-thane-host}

A route or a component can load a part when it is shown. The address is in a variable, so that the build leaves the import alone:

```ts title="src/app/components/Orders.ts" unchecked="it loads a script of another build, which is not here"
import { defineComponent, html, onCleanup, ref } from 'thane';

type Part = { start: (target: HTMLElement, props: { customer: string }) => () => void };
const address = '/orders/index.js';

export const Orders = defineComponent(() => {
  const place = ref<HTMLDivElement>();
  let gone = false;
  let stop = () => {};
  onCleanup(() => {
    gone = true;
    stop();
  });

  return {
    template: html`<div ${place}></div>`,
    onMount: async () => {
      const part: Part = await import(address);
      if (!gone) stop = part.start(place.el, { customer: 'Ada' });
    },
  };
});
```

The type `Part` is a promise that nobody checks. Agree on it, and test the pages with both parts in them.

### One part for each address {#by-address}

When a page shows one part at a time, let the server decide: `/orders/` is one app and `/account/` is another, each with its own `index.html`. A link between them loads a page. That is the least connected form, and [the names](#how-it-works) cannot collide.

### Tags in place of functions {#as-tags}

A part can define [a custom element](/docs/recipes/custom-elements) instead of exporting a function. The browser then starts and ends it.

## Pitfalls {#pitfalls}

- **One part may have routes.** There is one address bar. The router reads all of it, and a second app with routes in the page would answer to the same clicks.
- **`registerGlobalStyles()` is global for everyone.** Leave it to the page, and take colours from CSS variables that the page sets.
- **Every part brings the runtime.** [What ships](/docs/concepts/what-ships) has the size of it. Two parts are fine, and twenty on one page are an argument for one project.
- **Ask first whether you need it.** One repository with a folder for each team, and one build, gives you checked props between the parts. What it does not give you is a release of your own.
