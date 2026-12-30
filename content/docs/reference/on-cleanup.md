---
title: onCleanup
heading: onCleanup()
description: Registers what undoes something, a timer, a listener or a connection, to run when the component goes or before the effect runs again.
group: API of thane
order: 130
since: 0.3.0
checked: 2026-12-27
errors: [THANE428]
related:
  - /docs/guide/lifecycle
  - /docs/reference/effect
  - /docs/guide/effects
  - /docs/reference/define-component
---

<Signature of="onCleanup" />

Computeds, effects and linked signals of a component end with it. An interval, a listener on the window or an open socket does not, because the browser knows nothing of components. Call `onCleanup()` on the line after you start one, and say there how it stops.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `fn` | `() => void` | Undoes what was set up. It is called once |

When it is called depends on where `onCleanup()` stands:

| Called in | `fn` runs |
| --- | --- |
| A component's setup, or its `onMount` | When the component is destroyed |
| A run of an `effect()` | Before the effect's next run, and when the effect is disposed |

## Returns {#returns}

Nothing. There is no way to take a cleanup back.

## Example {#example}

<Example id="api-on-cleanup" />

The first timer does not go on counting in the dark. `when()` destroys a component that it hides, and showing it again makes a new one.

## Usage {#usage}

### A listener on the window {#a-listener}

An `@event` in a template goes with its element. A listener on `window` or `document` is yours to remove, and it needs the same function for that.

<Example id="api-on-cleanup-listener" />

### A connection for each value of a signal {#a-connection}

In an effect the cleanup belongs to the run. A new train closes the line of the one before, and destroying the component closes the last. The function that opens the feed returns the one that closes it, so it can be handed straight on.

<Example id="api-on-cleanup-effect" />

### A helper that needs no goodbye {#a-helper}

`onCleanup()` works in any function that is called while the setup runs, in this file or another. The interval and its end can then live in one place, and no component has to remember the second half.

<Example id="api-on-cleanup-helper" />

## Caveats {#caveats}

- **Call it while the setup, `onMount` or the effect is running.** In an event handler, a timer or a module there is nothing it could belong to. A development build throws there, and a production build does nothing.
- **After an `await` it is too late.** The function that was running has returned by then. Register first, and wait afterwards.
- **Cleanups run in the order they were registered.** If one throws, the error is reported and the others still run.
- **`onDestroy` comes first.** When a component is destroyed its children go before it. Then its own `onDestroy` runs, then its cleanups and the end of its effects, in the order they were made.

## Common mistakes {#common-mistakes}

In React an effect returns its cleanup. Here nothing calls what it returns, and each run would leave one more timer behind:

<Example id="thane428" />

The same code reports a cleanup that `onMount` returns.
