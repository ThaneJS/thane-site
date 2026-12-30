---
title: Cache loaded data
heading: Cache loaded data in Thane
description: A Map of promises with a time beside each is a cache of 22 lines. Going back is instant, two readers share one request, and a failure is not kept.
group: Loaded data
order: 510
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [cache, TanStack Query, SWR, stale while revalidate, dedupe, prefetch, invalidate]
comingFrom:
  react: "`useQuery` of TanStack Query with a `queryKey` and `staleTime`, or `useSWR`."
  vue: "`useQuery` of TanStack Query or Pinia Colada, or `useAsyncData` with a key in Nuxt."
  svelte: "TanStack Query, or the `load` functions of SvelteKit, which run again when their inputs change."
  solid: "`query()` of Solid Router, or TanStack Query."
  angular: "A service with a `Map`, `shareReplay()` of RxJS, or TanStack Query."
related: [/docs/guide/loading-data, /docs/recipes/refetch-data, /docs/recipes/lazy-pages, /docs/recipes/save-on-the-device]
---

Three books, and a server that takes its time. Look at one, then another, then the first again.

<Example id="cache-loaded-data" />

The second visit is answered in 0 ms, and the log has one request for each book. After a minute the cache asks again.

## How it works {#how-it-works}

### The request goes through a function that remembers {#get}

`getBook(id)` looks into a `Map`. If there is an answer from the last minute it returns that, and otherwise it sends the request and writes it down. The async computed calls it like any request and does not know about the cache.

### Keep the promise, and not the value {#promises}

The promise is in the map from the moment the request leaves. A second component that wants the same book a moment later gets the same promise, so there is one request and not two.

### A failure is thrown away {#failures}

A promise that failed would give the same failure for a minute. It is taken out again, so the next look asks the server.

### Forget, then reload {#invalidate}

"Load again" calls `forgetBook()` and then `book.reload()`. Do the same in an [action](/docs/guide/saving-data) that changes a book: forget it first, and what loads next is new.

## Variations {#variations}

### One value for the whole app {#one-value}

Countries, the session and the settings have no id. They need no map, because an async computed in a module is loaded once and kept:

<Example id="cache-loaded-data-store" />

Both parts read `countries`, and the log shows one request. `countries.reload()` is how to renew it.

### Ask before the click {#prefetch}

A pointer over a link announces a click. With `@pointerenter=${getBook(one.id)}` on the button, the book is on its way by the time it is wanted. Add `@focus` for those who come by keyboard. Because the promise is kept, the click that follows sends no second request.

### Show the old one, load the new one {#stale}

Within one async computed this is what [`reload()`](/docs/recipes/refetch-data) does. Between different ids, the map has to return the old answer, and a signal has to tell the page about the newer one. If you need that for many kinds of data, look at a package made for it.

> [!NOTE]
> **When a package is the better answer.**
>
> Keys made of several values, a limit on memory and refetching on focus are each a small thing. Together they are a library. The package `@tanstack/query-core` has no framework in it. Its observers have a `subscribe()` method, and what that calls can write a signal.

## Pitfalls {#pitfalls}

**A shared request must not be cancelled by one reader.** The async computed has an `AbortSignal`, and `getBook()` is not given it. If the first component aborted the request on leaving, the second would lose its answer too.

**Keep promises in the map, and not computeds.** A `computed()` that is made while a component is set up belongs to that component, and ends with it. The next reader would find a dead one in the map.

**Somebody else's data stays in memory.** Empty the map on sign-out. On a shared computer the next person is in the same tab.

**The map only grows.** Sixty books are nothing. For search results, where every word is a new key, drop the oldest entry above a certain size.

## Accessibility {#accessibility}

The buttons say with `aria-pressed` which book is shown. "Loading…" is a `role="status"`, and with the cache it is heard once for each book. An answer that is there at once needs no announcement.
