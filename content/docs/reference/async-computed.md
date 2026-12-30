---
title: AsyncComputed
description: What computed() gives for an async function. The loaded value, with its loading and error state and the calls to load it again.
group: Types of thane
order: 305
since: 0.3.0
checked: 2026-12-27
errors: [THANE419, THANE420, THANE424, THANE426, THANE427, THANE429]
related:
  - /docs/reference/computed
  - /docs/reference/when
  - /docs/reference/action
  - /docs/guide/loading-data
  - /docs/recipes/refetch-data
---

<Signature of="AsyncComputed" />

`computed(async (signal) => …)` gives an `AsyncComputed<T>`. Called, it is the value that was loaded last, or `undefined` before there is one. Its members say what is happening to it, so that no component needs signals named `isLoading` and `lastError`.

## Members {#members}

| Member | Gives | What it is for |
| --- | --- | --- |
| `ship()` | `T \| undefined` | The value. It stays while the next one loads, and after a load that failed |
| `ship.loading()` | `boolean` | `true` while a load is running, the first and every other |
| `ship.error()` | `Error \| undefined` | What the newest load failed with |
| `ship.reload()` | `void` | Loads again, though nothing it read has changed |
| `ship.load()` | `Promise<T>` | The value of the load that is current, for another async computed to wait for. It rejects when that load fails |
| `ship.optimistic(next, { key })` | `void` | Shows a value before it is saved. For the function of an `action()` only |
| `ship.subscribe(callback)` | `() => void` | As on every signal |
| `ship.dispose()` | `void` | Stops following, and aborts a load that is running |

The first read of any of them starts the load. A computed that nobody reads asks the server for nothing.

## Example {#example}

A component that shows the state of a load does not care what was loaded. `AsyncComputed<unknown>` takes them all:

<Example id="api-async-computed" />

Every third request of this example fails. The reading stays on the page, and the message stands below it.

## Usage {#usage}

### Show it {#show}

`when()` takes the computed itself and picks a template by its state. Its page has [an example](/docs/reference/when#a-load) in which a load fails. `ship()?.name` in a text is fine too, if the failure is shown somewhere.

### Load one thing after another {#one-after-another}

The crew belongs to a ship, and the ship has to be loaded first. In the second computed, `await ship.load()` waits for it. The value has no `undefined` in it then, and a new berth starts both.

<Example id="api-async-computed-load" />

If the ship fails to load, so does the crew, with the same error.

### Save, and load again {#save}

After an `action()` has saved something, call `reload()` in it. To show the change without waiting, use `optimistic()`, which reloads by itself. [Saving data](/docs/guide/saving-data) has both.

## Caveats {#caveats}

- **The newest load wins.** If a source changes in the middle of a load, its `signal` is aborted and its answer is dropped, however late it comes.
- **Pass on the `signal`.** Without it the old request runs to its end for nobody. A `fetch()` that lacks it is a warning (`THANE424`).
- **An `await` in an inner function is that function's own.** In `ids().map(async (id) => …)`, what the arrow function reads after its `await` is not followed. Read those signals before the `map()`.
- **The type has to say that it is a promise.** A function without `async` that returns one makes an `AsyncComputed` too. Where the type is `any` the build cannot tell, and a development build throws at the first read.
- **It does not cache between components.** One made in a setup loads for each instance. Put it in a module, and all of them share one value and one request.
- **As a prop, it is yours to watch.** The build checks that a component shows the failure of a computed it makes or imports. It does not look into one that was passed in.

## Common mistakes {#common-mistakes}

A load that can fail and does not say so leaves people waiting for a page that will not change:

<Example id="thane420" />

Reading the value of another load gives `undefined` until it is there, and the function has gone on by then:

<Example id="thane427" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE419` | `ship(changed)`, a write | An `action()` that saves it, with `optimistic()` |
| `THANE426` | `for await` in the function, or a generator: many values where a run has one | A signal that an `effect()` writes, with `onCleanup()` to close the source |
| `THANE429` | `computed(loadShip)`, whose reads after an `await` are not followed | `computed(async (signal) => loadShip(signal))` |
