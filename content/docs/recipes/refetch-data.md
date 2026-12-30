---
title: Refetch data
heading: Refetch and poll data in Thane
description: Call reload() on the async computed, from a button, a timer or a tab that comes back. What was there stays, and a failed refresh is said beside it.
group: Loaded data
order: 500
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [refetch, reload, refresh, polling, retry, revalidate, setInterval, invalidate]
comingFrom:
  react: "`refetch()` and `refetchInterval` of TanStack Query, or a counter in the dependencies of `useEffect`."
  vue: "`refresh()` of Nuxt's `useFetch`, or `refetch()` of TanStack Query."
  svelte: "`invalidate()` in SvelteKit, or `refetch()` of TanStack Query."
  solid: "`refetch()` of `createResource`."
  angular: "`reload()` of `resource()` and `httpResource()`."
errors: [THANE420]
related: [/docs/guide/loading-data, /docs/recipes/cache-loaded-data, /docs/recipes/live-data, /docs/guide/effects]
---

A departure board is out of date as soon as it is read. Load it again by hand, or every three seconds.

<Example id="refetch-data" />

Every fourth request fails, so press **Refresh** a few times. The old times stay, and a line says that they are old.

## How it works {#how-it-works}

### reload() asks again {#reload}

`board` is an [async computed](/docs/guide/loading-data), and `board.reload()` runs its function now. The value it had stays on the page meanwhile, and `board.loading()` is `true`. The button uses that for its text.

When what is asked for changes, do not reload. An async computed that reads `station()` loads again by itself when `station` is written.

### A timer belongs to an effect {#polling}

The effect reads `follow()`. Ticked, it starts an interval, and `onCleanup()` stops it when the box is cleared or the board leaves the page. There is no other place where a timer has to be remembered.

The interval skips a turn while a request is on its way. A reload overtakes the run before it. With a slow server, an interval without that check would cancel every request before it is answered.

### A failed refresh is said, and hides nothing {#failure}

`board.error()` is shown in a line of its own, below a table that stays. Times from a minute ago are worth more than an empty box. The build insists on the line, because a `failed` template alone would never show for a refresh:

<Example id="thane420-reload" />

## Variations {#variations}

### Try again before giving up {#retry}

A request that fails once often works a moment later. Put the tries between the async computed and the request:

<Example id="refetch-data-retry" />

`retry()` waits longer after each failure, which gives a busy server some air. The signal is asked twice. A run that has been overtaken must not go on sending. Retry what only reads: a payment that seemed to fail may have gone through.

### When the tab comes back {#tab-visible}

People leave a tab open for days. In `onMount`, listen to `visibilitychange` on `document` and call `board.reload()` when `document.visibilityState` is `'visible'`. Take the listener away with `onCleanup()`. The same check in the interval spares the server the boards that nobody is looking at.

### After a change {#after-a-save}

An [action](/docs/guide/saving-data) that changed something can end with `board.reload()`. With `board.optimistic()` in it there is no need, since the computed loads again when the action is done.

## Pitfalls {#pitfalls}

**Do not empty the table while it loads.** `when(board, …)` keeps it for you. A `when(board.loading(), …)` around the whole would blink every three seconds, and lose the place of whoever is reading.

**Polling is a cost for the server.** A thousand open boards at three seconds are over three hundred requests a second. If the news is rare, a [connection that the server writes to](/docs/recipes/live-data) is the better tool.

**A reload is not a cache.** `reload()` always asks. To ask only when the answer is older than a minute, see [Cache loaded data](/docs/recipes/cache-loaded-data).

## Accessibility {#accessibility}

The button keeps its place and its focus while it loads, because its text changes and it is not disabled. The table has `aria-busy` for the same time. A failure is a `role="alert"` and is read out at once. New times are not, on purpose: a table that is announced every three seconds makes the page unusable with a screen reader.
