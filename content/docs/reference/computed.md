---
title: computed
heading: computed()
description: Works out a value from the signals its function reads, and keeps it current. With an async function, it loads a value and loads it again.
group: API of thane
order: 105
since: 0.2.0
checked: 2026-12-27
errors: [THANE417, THANE418, THANE419, THANE420, THANE427, THANE429, THANE431, THANE432]
related:
  - /docs/guide/computed
  - /docs/guide/loading-data
  - /docs/reference/async-computed
  - /docs/reference/linked
  - /docs/reference/effect
---

<Signature of="computed" />

Give `computed()` the function that works a value out, and read the result like a signal. There is no list of dependencies to keep: the signals the function read on its last run are the ones it follows.

One name covers two jobs. A plain function gives a derived value, which is there from the start. An `async` function gives a value that is loaded, which is `undefined` until it arrives.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `derivation` | `() => T` | Reads signals and returns a value. It writes no signal and makes none |
| `derivation` | `(signal: AbortSignal) => Promise<T>` | Loads the value. `signal` is aborted when a newer run takes over or the computed is disposed, so pass it to `fetch()` |

Write an async function in the call itself, `computed(async (signal) => …)`. The build compiles it there, so that signals read after an `await` are followed too.

## Returns {#returns}

| Function | Result |
| --- | --- |
| Plain | A `ReadonlySignal<T>` with `dispose()`, which stops it. After that a read gives the last value |
| `async` | An `AsyncComputed<T>`: the value, with `loading()`, `error()`, `reload()`, `load()` and three other members |

## Example {#example}

<Example id="api-computed" />

`total` reads `net`, and `net` reads `hours`. A move of the slider writes one signal, and both amounts are worked out from it.

## Usage {#usage}

### Narrow a list {#narrow-a-list}

Keep the whole list and the words that were typed, and derive what shows. There is then no second list that could fall behind the first.

<Example id="api-computed-filter" />

### Tell others only of a real change {#a-gate}

A computed notifies when its value differs from the last one it gave. Put one between a signal that changes often and work that should not run often. Here the text changes with every key, and the effect runs when the limit is crossed:

<Example id="api-computed-gate" />

### Load a value {#load-a-value}

An `async` function makes the computed a loader. It starts when something first reads it, and runs again when a signal it read has changed. Choose Bergen and then Oslo in a hurry: the older request is aborted, and its answer never replaces the newer one.

<Example id="api-computed-async" />

`when()` is given the computed itself and shows it by its state. The members it shows here, and the rest of them, are on the page of `AsyncComputed`. This form is new in 0.3.0.

## Caveats {#caveats}

- **It runs as it is made, and then only when it is wanted.** If a template, an effect or another computed follows it, it runs after each change. If nothing does, it waits for the next read, and ten writes in between cost nothing.
- **A read is never stale.** A `batch()` holds notifications back, and a read inside it still sees what was written. It looks at the sources, and the function runs if one of them has changed. Before 0.4.1 it also ran after a write to any other signal.
- **An error belongs to the reader.** When the function throws, each read throws that error until a source changes. What subscribes, such as a text in a template, keeps the last value, and the error is reported to the page.
- **A setup owns what it creates.** A computed made in a setup, an `onMount` or a run of an effect is disposed with it. One in a module follows its sources until you call `dispose()`.
- **Each new object is a new value.** `computed(() => ({ … }))` differs from itself after every run, so its followers are told each time. Return a number, a text or an item that already exists where you can.

## Common mistakes {#common-mistakes}

A computed that writes would write whenever somebody happens to read it. What it wants to write is a value of its own:

<Example id="thane418" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE417` | `const net = hours() * 85` in the setup | `const net = computed(() => hours() * 85)` |
| `THANE419` | `total(100)`, a write to the result | Write the signal it reads. For a value that is derived and then edited, use `linked()` |
| `THANE420` | An async computed that a template shows, and no sign of its failure | A `failed` template in its `when()`, or a read of `error()` |
| `THANE427` | `ship()` inside another async computed, where it may be `undefined` | `await ship.load()` |
| `THANE429` | `computed(loadBoard)`, an async function by its name (a warning) | `computed(async (signal) => loadBoard(signal))` |
| `THANE431` | A read of a `const` that is declared further down | Declare them in the order they are read |
| `THANE432` | `signal()` or `effect()` inside the function | Make it in the setup or the module |
