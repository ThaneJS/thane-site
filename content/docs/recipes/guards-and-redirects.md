---
title: Guard a route, or redirect it
heading: Guards and redirects in Thane
description: canEnter decides whether a page may be opened, and redirectTo sends an old address to the new one. Both run before the page's code is fetched.
group: Routing
order: 810
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [canActivate, beforeEnter, navigation guard, redirect, moved permanently, middleware]
comingFrom:
  react: "A `loader` that throws `redirect()` in React Router, or a component that renders `<Navigate>`."
  vue: "`beforeEnter` and `redirect` of a route, or `router.beforeEach()`."
  svelte: "`redirect()` in a `load` function or in `hooks.server` of SvelteKit."
  solid: "`<Navigate>`, or `redirect()` in a `query` of Solid Router."
  angular: "`canActivate` and `redirectTo` of a route."
related: [/docs/recipes/protected-routes, /docs/recipes/authentication, /docs/recipes/not-found-and-error-pages, /docs/guide/routing]
---

Nobody should be at the checkout with an empty basket, and last year's receipts still have an address that is gone. Follow all four links, then add a coffee and try the checkout again.

<Example id="guards-and-redirects" />

## How it works {#how-it-works}

A route may have a `canEnter`. The router calls it before it fetches the page, with the route that is about to open. What it returns decides:

| It returns | What happens |
| --- | --- |
| `true` | The page opens |
| A path, such as `'/'` | The visitor goes there instead |
| `false` | The visitor stays on the page that is on screen, and the address goes back. On a first visit there is no such page, so `notFound` shows |
| A promise of one of these | The page on screen stays until it is settled |

`basket().length > 0 || '/'` reads as a sentence: true, or else the menu.

A route with `redirectTo` has nothing but that. It is a path, or a function that makes one from the parameters of the old address. The redirect takes the place of the old entry in the history, so the back button does not run into it again.

All of these paths are checked against the table. If the menu moves to `/menu`, the build points at this guard.

## Variations {#variations}

### Ask the server {#ask-the-server}

`canEnter` may be `async`. When it throws, for example because the session could not be read, nobody is let in and the [error page](/docs/recipes/not-found-and-error-pages) shows. Keep the answer in a store, so that each page does not ask again.

### Come back after signing in {#come-back}

A guard may add the present address to the path it returns, and the sign-in page then knows where to go afterwards. [Protected routes](/docs/recipes/protected-routes) has the whole of it.

### Stop somebody from leaving {#leaving}

There is no guard for leaving a page. For a form that is half filled in, keep the draft in a store: then leaving costs nothing. The `beforeunload` event of the browser covers closing the tab, and it does not fire for links inside the app.

## Pitfalls {#pitfalls}

**A guard is not a lock.** It runs in the visitor's browser, on code that they can change. It spares honest people a page that would not work. What may be read or changed is for the server to decide, at every request.

**The guard ran before, and things have changed.** It is asked on entering and not again. If the basket can become empty while the checkout is open, the page has to handle that as well.

**Redirects that chase each other.** `/a` to `/b` and `/b` to `/a` would never end. The router stops after ten in a row, and says so in the console of a development build.

**Search engines.** A redirect of the router needs a script. For an address that has moved for good, let the server or the host answer with a 301 as well.

## Accessibility {#accessibility}

Being sent somewhere else without a word is confusing, more so for someone who does not see the page change. If the reason is not plain from the page they land on, say it there: "Your basket is empty" next to the menu, in a `role="status"`.
