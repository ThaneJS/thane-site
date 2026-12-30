---
title: signal
heading: signal()
description: Makes a value that is read and written by calling it, and that tells each of its readers when it changes. Covers the type Signal too.
group: API of thane
order: 100
since: 0.2.0
checked: 2026-12-27
errors: [THANE414, THANE417, THANE432, THANE434]
related:
  - /docs/guide/signals
  - /docs/reference/computed
  - /docs/reference/linked
  - /docs/reference/readonly-signal
  - /docs/reference/rules-signals
---

<Signature of="signal" />

`signal()` holds one value that the page shows and a handler changes. Call it without an argument to read the value, and with one to write it. A template, a `computed()` or an `effect()` that read the signal follows it from then on, so a write reaches the page without a second step.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `initialValue` | `T` | The first value, which is read once. It gives the signal its type. Write the type out when the first value says too little: `signal<User \| null>(null)`, `signal<Book[]>([])` |

## Returns {#returns}

A [`Signal<T>`](#type-signal). It is a function: `seats()` gives the value, and `seats(3)` sets it and gives back `3`.

## Example {#example}

<Example id="api-signal" />

The component's function runs once. After that, a click writes `seats`, and only the texts and the two `disabled` attributes are worked out again.

## Usage {#usage}

### Text and ticks from a form {#a-form}

The bindings `bind:value` and `bind:checked` take the signal itself, without its call, because they write it as well as read it. The first wants a signal of a string, the second one of a boolean.

<Example id="api-signal-field" />

### A list that changes {#a-list}

A write counts as a change when the new value is another one, so a list is written as a new array. For one item, copy that item and keep the rest.

<Example id="api-signal-list" />

A row whose item is the same object is left alone. Here a tick writes into one row, however long the list is.

### State that two components share {#shared-state}

Nothing ties a signal to a component. Put it in a module, export it with the functions that write it, and import it where it is needed.

<Example id="api-signal-store" />

### Code that wants a callback {#subscribe}

`subscribe()` calls a function with each new value and returns the function that stops it. It is for handing a value to something that is not a template: a player, a chart, a log. Inside a component, give what it returns to `onCleanup()`.

<Example id="api-signal-subscribe" />

For most work an `effect()` is shorter, since it finds out by itself what to follow. A subscriber follows the one signal it was added to, and runs in the middle of the notification, before any effect does.

## The type Signal {#type-signal}

<Signature of="Signal" />

| Member | What it does |
| --- | --- |
| `seats()` | Gives the value. In a template, a computed or an effect it is followed |
| `seats(3)` | Writes the value, and notifies when it differs from the one before |
| `seats.subscribe(callback, skipInitial?)` | Calls `callback` with the value now and at each change, and returns a function that stops it. With `true`, the call with the present value is left out |

The third member of the signature, `[writable]`, exists for the type checker alone. It is what stops you from passing a `computed()` where something will be written.

Write `Signal<T>` for a prop that the child writes. The parent passes the signal without its call:

<Example id="api-signal-prop" />

A child that only shows the value has no use for a signal: give it a plain `number` and pass `adults()`, and it follows all the same. When it has to be a signal and is not written, take a `ReadonlySignal`.

## Caveats {#caveats}

- **Equal means `Object.is`.** Writing the value a signal already has tells nobody. `NaN` equals `NaN`, and an array that was pushed to equals itself.
- **A write notifies before the next line runs.** Two writes in a row are two notifications, and a reader can see the first new value beside the second old one. Where that shows, put both in a `batch()`.
- **A write inside a subscriber or an effect waits its turn.** The value is there at once for whoever reads it. Its own subscribers are told after the notification that is running.
- **A read elsewhere is a snapshot.** `const half = seats() / 2` in a setup is a number that never changes again. The build refuses to show such a variable (`THANE417`).
- **A signal in a module lives as long as the page.** Leaving the component that shows it does not reset it.

## Common mistakes {#common-mistakes}

An array that is changed in place is the array it was, so the signal has nothing to tell. TypeScript has no objection to `push()`, and the build does:

<Example id="thane434" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE414` | `${seats}`, `!open`, `@input=${name}`: the signal without its call | `${seats()}`, `!open()`, `@input=${(e) => name(e.currentTarget.value)}` |
| `THANE417` | `const total = seats() * 12` in the setup, shown in the template. Or `let total = 0` as state | A `computed()`, or a signal |
| `THANE432` | A signal made inside a `computed()`, where each run makes it anew | Make it once: in the setup, in a module, or in the function that loads the items |
