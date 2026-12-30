---
title: Load pages lazily
heading: Load pages lazily in Thane
description: An import() in the route table gives each page a file of its own, fetched when the page is opened. How to fetch it earlier, and when not to split.
group: Routing
order: 820
status: built-in
since: 0.2.0
checked: 2026-12-27
keywords: [code splitting, lazy route, chunk, dynamic import, prefetch, preload]
comingFrom:
  react: "`lazy()` with `<Suspense>`, or `lazy` of a route in React Router."
  vue: "`component: () => import('./Page.vue')`, which is nearly the same."
  svelte: "SvelteKit splits by route by itself, and `data-sveltekit-preload-code` fetches early."
  solid: "`lazy(() => import('./Page'))`, with its `.preload()`."
  angular: "`loadComponent: () => import('./page')`, and a preloading strategy."
related: [/docs/recipes/load-code-on-demand, /docs/recipes/analyse-the-bundle, /docs/recipes/not-found-and-error-pages, /docs/guide/routing]
---

A visitor who came for the timetable should not download the page with the fares. Open one of the two and watch the list: the shell asks the browser which scripts it has fetched so far.

<Example id="lazy-pages" />

## How it works {#how-it-works}

The route has a function instead of a component:

```js title="src/routes.ts" unchecked="two lines of the example, side by side"
'/': { component: HomePage },
'/fares': { component: () => import('./pages/Fares.js').then((m) => m.FaresPage) },
```

The build sees the `import()` and puts that module in a file of its own, with whatever only it uses. What several pages share goes into a common file. The name of the file has a hash of its content, so it can be cached for a year.

A production build also names the files of a route in that route's own HTML, as `<link rel="modulepreload">`. A visitor who opens `/fares` first gets the page's file together with the main one, and not after it.

`.then((m) => m.FaresPage)` picks the page from the module. It is the one form Thane takes, and there are no default exports to choose between.

While the file is on its way the old page stays on screen. There is no empty outlet and no placeholder to write. If another link is clicked meanwhile, only the last one opens. In an app where a page [loads data](/docs/guide/loading-data) a thin bar shows after 200 ms, and `loading: {}` in the route table asks for it in any other.

## Variations {#variations}

### Fetch it when the pointer comes near {#fetch-early}

Between pointing at a link and pressing the button there is often time for a small file.

<Example id="lazy-pages-early" />

It is the same `import()` as in the table, so the browser fetches the script once, and the router finds it ready. `@focus` does the same for the keyboard. This fetches the code of the page and not its data.

### Fetch the rest when nothing else is going on {#fetch-when-idle}

In the shell's `onMount`, `requestIdleCallback(() => import('./pages/Fares.js'))` brings in a page that most people open next. Safari has no `requestIdleCallback`, so fall back to a `setTimeout`.

### Do not split at all {#do-not-split}

Import the page at the top and write `component: FaresPage`. It is then part of the main file. For the first page, and for pages of a few hundred bytes, one request less is worth more than the bytes. `HomePage` in the example is such a page.

## Pitfalls {#pitfalls}

**Importing the page elsewhere as well.** One ordinary `import` of `pages/Fares.js` in the shell, for a constant perhaps, pulls the whole page into the main file. Keep what is shared in a file of its own. [Analyse the bundle](/docs/recipes/analyse-the-bundle) shows where a module ended up.

**A file that is gone after a deploy.** Someone has the site open, you publish, and the old file is not there any more. The import fails, and the browser remembers that until the page is reloaded. The `error` route is where you offer it: see [not-found and error pages](/docs/recipes/not-found-and-error-pages).

**Splitting too finely.** Ten files of 300 bytes cost more than one of 3 KB. The page is a good unit, and a [heavy part within a page](/docs/recipes/load-code-on-demand) is the next.

## Accessibility {#accessibility}

The change of page comes some moments after the click. The bar of the router has a label for screen readers, "Loading", which `label` in the table changes. Where the focus goes when the page is there is up to you, and [manage focus](/docs/recipes/manage-focus) has a heading that takes it.
