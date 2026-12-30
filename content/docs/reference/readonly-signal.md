---
title: ReadonlySignal
description: The type of a signal that can be read and not written. Use it for props and for what a store shows to the rest of the app.
group: Types of thane
order: 300
since: 0.2.0
checked: 2026-12-27
errors: [THANE419]
related:
  - /docs/reference/signal
  - /docs/reference/computed
  - /docs/guide/shared-state
  - /docs/guide/props
---

<Signature of="ReadonlySignal" />

A `ReadonlySignal<T>` is something to call for a value, and to follow. You have one whenever you call `computed()`, and without naming it in `loading`, `error`, `pending` and `currentPath`. Write the name yourself where you want to promise that a value is only read.

## Members {#members}

| Member | Type | What it does |
| --- | --- | --- |
| `percent()` | `T` | Gives the value. A template, a computed or an effect that reads it follows it |
| `percent.subscribe(callback, skipInitial?)` | `() => void` | Calls `callback` with the value now and at each change. Returns the function that stops it. `true` leaves the first call out |

## Example {#example}

`Meter` has to work with any percentage, whether it is written or worked out. A `Signal<number>` fits here, and so does what `computed()` gives:

<Example id="api-readonly-signal" />

It does not work the other way. A `ReadonlySignal` is refused where a `Signal` is asked for, because the code there may write it.

## Usage {#usage}

### Close a store {#a-store}

Keep the signal to the module and export it under this type. Other files can show the number of visitors, and only `enter` and `leave` can change it.

<Example id="api-readonly-signal-store" />

This is a promise of the types. The value is the same function as before, so code that casts the type away can still write it.

### Or a plain value {#a-plain-value}

A prop does not need this type to stay up to date. With `percent: number` in the child and `percent: charge()` in the parent, the child follows as well, and may be used with a constant. Take a `ReadonlySignal` when the child hands it on, or calls `subscribe()`.

## Common mistakes {#common-mistakes}

The free spaces follow from the parked cars, so there is nothing in them to set:

<Example id="thane419" />

Write what the value was worked out from. A value that starts from other state and is then edited is a `linked()` signal.
