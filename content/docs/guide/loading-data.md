---
title: Loading data
description: Fetch from a server with an async computed. Show the loading, empty and failed states, cancel what is no longer wanted, and share one load.
group: Data
order: 160
status: built-in
since: 0.3.0
checked: 2026-12-27
errors: [THANE420, THANE423, THANE424, THANE426, THANE427, THANE429]
keywords: [fetch, request, API, spinner, race condition, AbortController, useQuery]
comingFrom:
  react: "`useEffect` with `fetch` and two more states, `use()` with `Suspense`, or `useQuery` of a library."
  vue: "A `watch` that fetches, an async `setup()` in `Suspense`, or `useFetch` from VueUse."
  svelte: "An `{#await}` block, or the `load` function of SvelteKit."
  solid: "`createResource`, with the signals read in the function in place of a source argument."
  angular: "`resource()` or `httpResource()`, or an observable with the `async` pipe."
do:
  - "Load with `computed(async (signal) => …)`, and pass `signal` on to `fetch`."
  - "Throw when the server answers with an error: `if (!response.ok) throw …`."
  - "Give `when()` the computed itself, with `loading` and `failed`."
  - "Wait for another load with `await other.load()`."
dont:
  - "Fetch in `onMount` or in an effect, and write a signal in `.then()`."
  - "Keep signals of your own for loading and for the error."
  - "Leave out what shows when the load fails."
  - "Define the function elsewhere and pass its name to `computed()`."
related: [/docs/guide/saving-data, /docs/recipes/refetch-data, /docs/recipes/cache-loaded-data, /docs/guide/routing, /docs/concepts/reactivity-model]
---

Between asking a server and having the answer, a page has several things to get right. It shows that something is on its way, or that it failed, and it must not show an old answer to a new question. An async computed is a `computed()` with an `async` function, and it holds all of that in one value.

<Example id="loading-data" />

Press **Next tea** and the computed loads again, because its function reads `id()`. The third press asks for a tea that does not exist, and the message of that failure takes the place of the card.

## Write the load {#writing-a-load}

The function gets one argument, an `AbortSignal`, and returns what it loaded. With a real server it holds a `fetch`:

```ts unchecked="there is no server to ask in an example"
const tea = computed(async (signal) => {
  const response = await fetch(`/api/teas/${id()}`, { signal });
  if (!response.ok) throw new Error(`There is no tea ${id()}`);
  return (await response.json()) as Tea;
});
```

The middle line is needed because `fetch` does not count a 404 or a 500 as a failure. Without it the page would try to show the text of an error as a tea.

What you get back is read in four ways:

| Read | It gives |
| --- | --- |
| `tea()` | What loaded last, or `undefined` before the first answer |
| `tea.loading()` | Whether a request is on its way |
| `tea.error()` | The `Error` of the latest run, or `undefined` |
| `tea.reload()` | Nothing: it loads again, now |

The first load starts when something reads the computed. One that nothing reads sends no request.

## The states {#states}

A list from a server has five states: loading, there, empty, failed, and there while a newer one loads. You can see each of them here. Choose how the server behaves, then ask it something:

<Example id="loading-data-states" />

`when()` takes the computed itself, and not `loans()`. That is how it can tell the states apart:

| State | What shows |
| --- | --- |
| Nothing has loaded yet | `loading` |
| Loaded | the second argument, which gets the value without `undefined` |
| Loads again | what is there stays, and `loans.loading()` is `true` |
| Failed for a new question | `failed` |
| Failed on a reload | what is there stays, and `loans.error()` says so |

Two of these are worth trying. Set the server to **fails** and press **Another member**: the old list goes, because it answers another question. Press **Reload** when a list is there, and the list stays with a line below it. A failed refresh is no reason to take away what someone is reading.

An empty list has loaded, so it is not a state of the request. The list's own `empty` option says what to show.

## When the last question wins {#cancelling}

People click faster than servers answer. Two requests are then on their way, and the older answer may be the last to arrive:

<Example id="loading-data-cancelling" />

Press **Lisbon** and then **Porto**. The answer for Lisbon would come after the one for Porto, and replace it. In place of that the first request is cancelled, as the log says, and Porto stays.

Each run of the function has an `AbortSignal` of its own. When a newer run starts, or the component goes, the signal is aborted. A `fetch` that was given it stops, and the server may be spared the work. Leave the signal out and the page is still right, since the answer of an old run is dropped. The request then runs to its end for nothing.

## One load that needs another {#one-from-another}

Sometimes the second request needs a part of the first answer. `load()` waits for it:

<Example id="loading-data-one-from-another" />

Reading `order()` in there would give `undefined` the first time, and the build stops you with `THANE427`. `order.load()` follows `order` as a read does, so another order means another depot. When the order fails, the depot fails with it, and one `failed` serves both.

Requests that do not need each other are waited for together: `await Promise.all([order.load(), prices.load()])`.

## Share a load {#in-a-store}

An async computed in a module belongs to the app. Whoever reads it first starts it, and the others get the same answer:

<Example id="loading-data-in-a-store" />

The heading and the opening hours both read `shop`, and the page says that one request was sent. The value is kept until you call `shop.reload()` or a signal that it read changes. For data by id, or a lifetime, see [Cache loaded data](/docs/recipes/cache-loaded-data).

## Where to load what {#where}

| The data | Where it is loaded |
| --- | --- |
| Is what the page is about, such as the article | The [load function of the page](/docs/guide/routing#page-loads) |
| Follows something on the page, such as a filter | An async computed in the component |
| Is used in several places, such as the session | An async computed in a store |
| Is the answer to a change | [An action](/docs/guide/saving-data) |
| Keeps arriving, such as prices over a socket | [A signal that the connection writes](/docs/recipes/live-data) |

A load function runs before its page shows, so that page has no loading state at all. The one before stays on the screen meanwhile.

## Common mistakes {#common-mistakes}

The page that never says it failed is found in most apps, because nobody sees it while developing. Here it does not build:

<Example id="loading-data-no-failure" />

The other is the load written by hand. It works on a fast connection, and shows the wrong answer on a slow one:

<Example id="loading-data-by-hand" />

## Limits {#limits}

- **Nothing is cached by key.** One async computed holds one value. Going back to an earlier `id` asks again, unless [you keep the answers](/docs/recipes/cache-loaded-data).
- **There are no retries and no polling.** `reload()` is what both are [made from](/docs/recipes/refetch-data).
- **The function is written in the call.** The build makes it follow what is read after an `await`, and has to see the function for that. For `computed(loadTea)` you get the warning `THANE429`.
- **It has to be built.** An async computed throws in a file that is run without the build, which matters for [tests](/docs/guide/testing).
- **A value that arrives in pieces** does not fit, as a run gives one value. A `for await` in it is `THANE426`.
