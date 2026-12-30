---
title: Keep filters in the URL
heading: Keep filters in the URL in Thane
description: A search that survives a reload and can be sent to a colleague. The route says which values it takes, and the page writes them as they change.
group: Routing
order: 880
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [query string, search params, query parameters, useSearchParams, shareable link, nuqs]
comingFrom:
  react: "`useSearchParams()` of React Router, or `useQueryState()` of nuqs."
  vue: "`route.query` with `router.replace()`, or `useRouteQuery` from VueUse."
  svelte: "`page.url.searchParams` with `goto('?…', { replaceState: true, keepFocus: true })` in SvelteKit."
  solid: "`useSearchParams()` of Solid Router."
  angular: "`ActivatedRoute.queryParamMap` with `router.navigate([], { queryParams })`."
related: [/docs/guide/routing, /docs/recipes/typed-routes, /docs/recipes/debounce-an-input, /docs/recipes/pagination]
---

"Look at these three books" should be a link and not a list of instructions. Type, sort and tick below, and read the address under the list. In an app it is the one in the address bar.

<Example id="filters-in-the-url" />

## How it works {#how-it-works}

**The route declares what it takes.** `search` in the route table has a parser for each value. `searchString('')` is a text, `searchOneOf(['title', 'year'], 'title')` one of two words, and `searchFlag()` a yes or no. What is missing or makes no sense becomes the second argument, so `?sort=colour` sorts by title.

**The page starts from the address.** `route.search` has the parsed values with their types, and each signal takes one as its first value. A reload and a link from a colleague both begin here.

**The address follows the signals.** `address` is a `computed()` that builds the path with `href()`, and one `effect()` writes it with `history.replaceState()`. A value that is the usual one is given as `undefined`, and `href()` leaves it out. `/books` stays `/books` until somebody filters.

**The page stays.** `navigate()` to another query would mount the page again, and the field would lose the focus after each letter. `replaceState` changes the address and nothing else. The router notices, so a later link to `/books` opens the whole list.

## Variations {#variations}

### A step back for each filter {#a-step-back}

`replaceState` keeps one entry in the history, and back leaves the page. For a filter that feels like a place, such as a tab or a page number, make it a link: `href('/books', { page: 2 })`. The page is then mounted for it, and back returns to the page before.

### When the server does the filtering {#server-side}

Give the same signals to an async `computed()`: it loads again when one of them changes and drops the older request. Wait for a pause in the typing first, as [debounce an input](/docs/recipes/debounce-an-input) shows, and let the address follow the settled text as well.

### A parser of your own {#your-own-parser}

Any function from the raw text to a value will do. `tags: (raw): string[] => raw?.split(',') ?? []` turns `?tags=green,black` into a list. A date, a price range or a sort with a direction work in the same way.

## Pitfalls {#pitfalls}

- **`null` in place of `history.state`.** The router keeps the scroll position there. Hand it back as the example does, or going back ends at the top.
- **Two owners.** If the address and the signals can both be changed from outside, they chase each other. Here it goes one way: the address is read once, at the start, and written from then on.
- **Everything in the address.** An open menu or a half-typed comment is nobody else's business. Put in it what a second person should see as well.
- **Names of people and other private things.** An address ends up in the history of the browser and in the logs of servers. A search for a customer may not belong there.

## Accessibility {#accessibility}

Each field has a label, and the list says "No book matches" when it is empty. For long lists, show the number of results in a `role="status"`. It is then read out after each change, and [announce changes](/docs/recipes/announce-changes#text-on-the-page) has an example.
