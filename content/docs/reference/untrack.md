---
title: untrack
heading: untrack()
description: Reads signals without following them. For a value that is wanted once, or in an effect that should not run when it changes.
group: API of thane
order: 120
since: 0.2.0
checked: 2026-12-27
errors: [THANE417, THANE435]
related:
  - /docs/reference/effect
  - /docs/guide/effects
  - /docs/reference/signal
  - /docs/reference/linked
---

<Signature of="untrack" />

In a `computed()` or an `effect()`, a read is also a subscription. Inside `untrack()` it is a read and nothing else. The function runs at once, and whoever is running does not follow what it reads.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `fn` | `() => T` | Reads signals. None of them is followed, including those read by the functions it calls |

## Returns {#returns}

What `fn` returns. The build knows the result as a value that was read once on purpose, so a template may show it.

## Example {#example}

<Example id="api-untrack" />

The effect needs the list to add to it, and has to run for the price alone. If it followed the list as well, each run would cause the next.

## Usage {#usage}

### A value from the moment the component was made {#read-once}

`const atFirst = unread()` is refused when a template shows it, because it looks like a value that was meant to change. `untrack()` says that you mean the first value.

<Example id="api-untrack-once" />

### A call into other code {#a-call}

An effect also follows the signals that are read by the functions it calls, in whatever file those are. When you call something that keeps its own state, wrap the whole call.

<Example id="api-untrack-call" />

Change the visitor's name: the log stays quiet. Without `untrack()` the visit would be recorded again for each letter.

## Caveats {#caveats}

- **It covers reads that happen while `fn` runs.** In an async computed, keep the `await` outside: `untrack(() => city())` is a value, and that is what to pass on.
- **In a computed it holds the value until the next run.** The function runs again when a signal it follows has changed, and then reads the untracked one afresh. A rate or a date stays what it was until that moment. Before 0.4.1 a read in a `batch()` could bring the new value earlier.
- **Writes are not affected.** A signal that is written in `untrack()` notifies as always, and in a computed it stays forbidden.
- **Handlers have no use for it.** Nothing is followed in an event handler, an `action()` or a timer.

## Common mistakes {#common-mistakes}

An effect that reads and writes one signal runs until it has nothing new to write. When every run writes something new, that is never:

<Example id="thane435" />

The other code that ends here is `THANE417`, for a setup variable that a template shows. Make it a `computed()` if the value should follow, and wrap the read in `untrack()` if once is meant.
