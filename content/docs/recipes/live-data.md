---
title: Live data with WebSocket
heading: Show live data over a WebSocket in Thane
description: An effect opens the connection, its handler writes a signal, and onCleanup closes it. With a status line and a retry that waits longer each time.
group: Loaded data
order: 540
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [WebSocket, EventSource, server-sent events, SSE, realtime, subscription, streaming, socket]
comingFrom:
  react: "A `WebSocket` in `useEffect`, closed by the function it returns, or `useSyncExternalStore`."
  vue: "`useWebSocket` or `useEventSource` of VueUse, or a `watchEffect` with `onWatcherCleanup()`."
  svelte: "An `$effect` that opens the socket and returns a function that closes it."
  solid: "`createEffect` with `onCleanup`, or `createWS` from Solid Primitives."
  angular: "`webSocket()` of RxJS with `toSignal()`, or `resource()` with a `stream`."
errors: [THANE426]
related: [/docs/guide/effects, /docs/guide/loading-data, /docs/recipes/refetch-data, /docs/recipes/web-workers]
---

An auction, with bids as they come in. After six of them the line drops. Wait a second and it is back.

<Example id="live-data" />

The example has no server. `services/FakeSocket.ts` has a small class with the constructor, the three handlers and the `close()` of the browser's `WebSocket`. In your app write `new WebSocket(…)` and leave that file out.

## How it works {#how-it-works}

### An effect holds the connection {#effect}

The effect reads `lot()` and opens a socket for it. Choose another lot and Thane runs the clean-up first, which closes the old line, and then the effect opens the new one. The same clean-up runs when the component leaves the page. There is one connection at any time.

### The handler writes a signal {#handler}

`onmessage` puts the new bid in front of the others and keeps four. A signal is all the page needs to know. Everything that is read from the bids, such as the highest, is a [computed](/docs/guide/computed).

### The line says how it is {#status}

A connection has no `loading()` and no `error()`, so the example has a signal for its state. Show it. Bids that have stopped coming look the same as an auction where nobody bids.

### Trying again {#reconnect}

When the line drops, a timer adds one to `attempt`. The effect reads that signal, so it runs again and connects. The wait doubles with each failure, to thirty seconds at most, and goes back to one second when a connection opens. If many visitors lose the line at the same moment, add a random part to the wait, so that they do not all return together.

## Variations {#variations}

### Server-sent events {#event-source}

When only the server speaks, `EventSource` is simpler to run: it is a normal HTTP response that does not end. The component stays the same, with `onopen`, `onmessage` and `close()`. The browser reconnects by itself, so `attempt` and the timer go.

### An answer that arrives in pieces {#stream}

A coding agent that answers, or an export that reports how far it is, begins with a click and has an end. That is an [action](/docs/guide/saving-data) with a `for await` in it:

<Example id="live-data-stream" />

`ask.pending()` is true until the last piece. Each call counts `run` up, and a loop whose number is no longer the latest stops. That covers the Stop button, a second question and a component that is gone. An async computed gives one value for a run, so it does not take a stream: a `for await` in one is `THANE426`.

### The same bids in several places {#in-a-store}

Put the signal and the effect in a module. The connection then opens when the module is first loaded, and stays for as long as the app is open.

### Load first, listen after {#initial-state}

Most pages need what is there already and then the changes. Load the list with an async computed, keep what arrives in a signal, and join the two in a computed by id. A message may arrive before the list does, and with ids it is not shown twice.

## Pitfalls {#pitfalls}

**Closing a socket also calls `onclose`.** Without `socket.onclose = null` in the clean-up, leaving the page would start the timer for a new connection.

**Write one value for a burst.** A price feed may send a hundred messages in a second. Collect them in a plain array and write the signal once in a frame, or [throttle](/docs/recipes/debounce-an-input#throttle) the writes.

**Check what arrives.** `JSON.parse()` gives `any`, and `as Bid` is a promise that you make to the compiler. When the server is not yours, test the fields before you use them.

## Accessibility {#accessibility}

The state of the line is a `role="status"`. The bids are not in one: a voice that reads each of them would never stop. For the answer that comes in pieces, `aria-live="polite"` with `aria-busy` lets a screen reader wait for the end, though not every one of them does. Offer a way to pause anything that moves for more than five seconds.
