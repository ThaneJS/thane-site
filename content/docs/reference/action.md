---
title: action
heading: action()
description: Wraps an async function that saves a change. A call never rejects, and pending() and error() tell the page how it went.
group: API of thane
order: 135
since: 0.3.0
checked: 2026-12-27
errors: [THANE421, THANE422, THANE423, THANE425, THANE430, THANE436]
related:
  - /docs/guide/saving-data
  - /docs/recipes/optimistic-updates
  - /docs/reference/async-computed
  - /docs/reference/rules-actions
---

<Signature of="action" />

An action is a change that has to be saved somewhere: an order, a message, a tick in a list. You write the `async` function that saves it. What comes back is a function that you call from a handler, which also knows whether a call is on its way and what the last one failed with.

Loading is the other half, and is not done here. A value that the page shows when it opens is an async `computed()`.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `run` | `(...args: A) => Promise<unknown>` | Saves the change. It may write signals after an `await`, and what it returns is not used. To fail, it throws |

## Returns {#returns}

An [`Action<A>`](#type-action), where `A` is the arguments of `run`.

## Example {#example}

<Example id="api-action" />

The first save fails, as the harbour has a Nordlys. Type another name and save again: the error is cleared when the new call starts.

## Usage {#usage}

### Go on when it worked {#go-on}

A call gives a promise of `true` or `false`, so what comes after it is an `if`. There is no `try` around it, and nothing to catch.

<Example id="api-action-then" />

The function empties the field after the `await`, once the item is saved. If the save fails, it never gets there, and the text is still in the field.

### Show the change before it is saved {#optimistic}

`optimistic()` puts a value over what an async computed has loaded. It shows at once. When the action throws, it is taken away. When it returns, the computed loads again, and the value stays until the answer is in.

<Example id="api-action-optimistic" />

The function maps the list by id, because it is applied again to any list that loads meanwhile. The `key` says which item the value is for. Tick one item twice, and the later tick is the one that shows, whichever save is answered first. If the later save throws while the earlier one is on its way, the earlier tick shows again. Values without a key are applied one after the other, in the order they were given.

When the load after a save fails, the value stays until a later load has worked, and the computed's `error()` says what went wrong. `await list.load()` gives what was loaded, without any optimistic value.

### An answer that arrives in pieces {#pieces}

An async computed gives one value for a run. An action may use `for await` and write a signal on each turn.

<Example id="api-action-stream" />

## The type Action {#type-action}

<Signature of="Action" />

| Member | Type | What it is |
| --- | --- | --- |
| `save(…)` | `(...args: A) => Promise<boolean>` | Runs the function. The promise is `true` when it finished and `false` when it threw. It never rejects |
| `save.pending()` | `boolean` | `true` from the start of a call until every call in flight has ended |
| `save.error()` | `Error \| undefined` | What a call threw. The next call clears it as it starts |

`A` is the list of arguments, as a tuple. `Action` alone is one without arguments, and `Action<[name: string]>` takes a name. Use it to write a control that works for any save:

<Example id="api-action-prop" />

## Caveats {#caveats}

- **Calls may overlap.** A second click starts a second save. Disable the button with `pending()` where that would do harm.
- **An error outlives a success beside it.** Of two calls in flight, one that ends well does not clear what the other threw.
- **`error()` is always an `Error`.** A text that was thrown becomes the `message` of one, and its `cause`.
- **A failure undoes no writes.** What the function wrote to signals before it threw stays written. Only optimistic values are taken away.
- **`optimistic()` is for as long as the action runs.** Called later, from a timer that the function did not wait for, it shows nothing, and a development build throws.
- **A function given to `optimistic()` may meet other data.** It is applied again to each list that loads. If it throws then, because its item is gone, that is reported and its value is left out.
- **It is not followed.** An effect that calls an action does not run again for the signals the action read.

## Common mistakes {#common-mistakes}

A call that never rejects is quiet when it fails. So the build wants somebody to read `error()`:

<Example id="thane421" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE422` | `count(before + 1)`, where `before` was read ahead of the `await` | `count(count() + 1)` |
| `THANE423` | A signal written after an `await` in a plain function | Make that function an action |
| `THANE425` | `list.optimistic(…)` in a handler, or in a function given by name | In the function written in the call of `action()` |
| `THANE430` | `list.optimistic([...list(), item])`, a value made from a read | `list.optimistic((shown) => [...shown, item])` |
| `THANE436` | A load in an action that the app starts itself | An async `computed()` |
