---
title: Not-found and error pages
heading: Not-found and error pages in Thane
description: Two routes answer for everything that goes wrong. notFound is for what does not exist, and error is for what failed.
group: Routing
order: 830
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [404, 500, error boundary, fallback route, catch all, page not found]
comingFrom:
  react: "`errorElement` and a `path: '*'` route in React Router, or `not-found.tsx` and `error.tsx` in Next.js."
  vue: "A route `/:pathMatch(.*)*`, and `router.onError()`."
  svelte: "`+error.svelte` and `error(404)` in SvelteKit."
  solid: "A route `*404`, and `<ErrorBoundary>`."
  angular: "A route `**`, and `withNavigationErrorHandler()`."
related: [/docs/recipes/fallback-pages, /docs/recipes/lazy-pages, /docs/guide/loading-data, /docs/recipes/error-reporting]
---

"This book does not exist" and "the catalogue is down" call for different words. After the first, trying again is pointless, and after the second it is the obvious thing to do. Open all three links.

<Example id="not-found-and-error-pages" />

## How it works {#how-it-works}

**`notFound` answers for an address without a route.** It also answers for a page whose load gives `null` or `undefined`. A book that was deleted has an address that looks right, and only the server knows better. So `loadBook` returns `null` for it, and `BookPage` never has to deal with a book that is not there.

**`error` answers for everything that throws:** a load, a guard, a page as it mounts, and a page file that did not arrive. The page gets what was thrown as `route.error`. Its type is `unknown`, because anything can be thrown.

**The address stays as it is.** The visitor sees what they asked for in the address bar and can copy, correct or reload it. `route.path` has it for the text.

Both have `robots: 'noindex'` in their `meta`, so a search engine that comes by does not keep them.

## Variations {#variations}

### A different answer in one part of the site {#per-section}

There is one `notFound` for the app. Inside it, `isActive('/shop/*')` tells whether the address is in the shop, and `when()` can show a search field for products there.

### An error in part of a page {#part-of-a-page}

A list of related books that fails is no reason to lose the book. Load it with an async `computed()` in the page, and `when()` shows its `failed` template in that spot. The `error` route is for what the page cannot do without.

### Tell somebody {#report-it}

In development the router also writes each failure to the console. A production build has no `console` calls, so there it says nothing. To hear of it yourself, send `route.error` to your server from the error page's setup. [Report errors](/docs/recipes/error-reporting) goes further.

## Pitfalls {#pitfalls}

**Returning `null` for everything.** `if (!response.ok) return null` turns a broken server into "this book does not exist". Return `null` for a 404 alone, and throw for the rest.

**"Try again" that cannot work.** A file that the browser failed to import stays failed for as long as the document lives. A button that calls `navigate()` would fail again at once. That is why the example reloads the page.

**The status code.** This page is made in the browser. The server had already answered, usually with a 200 and the app. If wrong addresses should give a real 404, the host has to know them: [fallback pages](/docs/recipes/fallback-pages) has the settings for the common ones.

**An error page that needs the network.** Import `ErrorPage` at the top, as here. An `import()` for it may fail for the same reason as the page did.

## Accessibility {#accessibility}

The title of the tab changes with the page, through `meta`. The message has `role="alert"`, so a screen reader says it although nobody moved there. Each page has something to do next: a link to the library, or a button. "404" by itself means little to most people, so the heading is a sentence.
