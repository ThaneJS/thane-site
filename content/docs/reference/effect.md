---
title: effect
heading: effect()
description: Runs a function now, and again each time a signal it read has changed. For work outside the templates, such as storage, timers and canvases.
group: API of thane
order: 110
since: 0.2.0
checked: 2026-12-27
errors: [THANE417, THANE423, THANE428, THANE435]
related:
  - /docs/guide/effects
  - /docs/reference/on-cleanup
  - /docs/reference/untrack
  - /docs/reference/linked
  - /docs/reference/rules-signals
---

<Signature of="effect" />

Templates keep the page up to date on their own. An effect does the same for everything that is not a template: the browser's storage, a canvas, a socket, a library with an API of its own. If what you want is another value, that is a `computed()`, or a `linked()` signal when it is also written by hand.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `fn` | `() => void` | The work. Every signal it reads while it runs is followed until the next run. What it returns is not used |

## Returns {#returns}

A function that stops the effect. It runs the cleanups of the last run and lets go of the signals. Inside a component you rarely call it, because the component does so when it is destroyed.

## Example {#example}

<Example id="api-effect" />

The first line is in the log before anything was clicked: an effect runs once as it is made, and that run is how it learns what to follow.

## Usage {#usage}

### Draw on a canvas {#a-canvas}

A canvas has no markup to bind, so an effect draws it. The element exists from `onMount` on, so the effect is made there, and it belongs to the component in the same way.

<Example id="api-effect-canvas" />

### Start a timer again when its pace changes {#a-timer}

What one run starts, the next has to stop. `onCleanup()` takes the function that does it, right where the timer is made.

<Example id="api-effect-timer" />

The interval reads and writes `shown`, and the effect does not run for it. That read is in a callback, after the run has ended, and only reads of the run itself are followed.

### Keep a draft on the device {#storage}

<Example id="api-effect-storage" />

The signal reads the storage once, as it is made. From there the effect writes one way, from the signal to the browser.

## Caveats {#caveats}

- **It runs after the page has been written.** An effect waits until the signal that changed has told its subscribers and the computeds. Then it runs, still inside the write that caused it: the line after `guests(3)` finds its work done.
- **Each write is a run, and a whole `batch()` is one.** Batch the writes of signals that change together. Otherwise the effect sees the first new value beside the second old one.
- **An error does not stop it.** It is reported to the page, and the effect runs again at the next change.
- **What a run writes is told when the run has ended.** If the effect also reads that signal, it runs once more, until it writes nothing new.
- **Two effects are not a sequence.** Effects of one signal run in the order they were made, until one of them stops reading it and later takes it up again. If one needs the result of another, let it read a signal or a computed.
- **In a module nothing ends it.** An effect made outside a component lives as long as the page, unless you call what `effect()` returned.
- **The log is for development.** `thane build --prod` takes `console` calls out, so an effect that only logs is empty there.

## Common mistakes {#common-mistakes}

The most tempting one is to load data in an effect. It works on a fast connection, and on a slow one the older answer can arrive last and stay:

<Example id="thane423-effect" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE417` | An effect whose only work is to copy one signal into another | `linked()`, or `computed()` when nobody else writes it |
| `THANE423` | A signal written in `.then()` or after an `await` | An async `computed()` for a load, an `action()` for a save |
| `THANE428` | `return () => clearInterval(timer)`, as in React | `onCleanup(() => clearInterval(timer))` |
| `THANE435` | `seen([...seen(), page()])`, which reads what it writes and never rests | Read `seen` in `untrack()` |
