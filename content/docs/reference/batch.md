---
title: batch
heading: batch()
description: Makes several writes count as one change, so effects and subscribers run once, with every new value in place.
group: API of thane
order: 125
since: 0.2.0
checked: 2026-12-27
errors: [THANE418, THANE423]
related:
  - /docs/guide/signals
  - /docs/reference/effect
  - /docs/reference/action
  - /docs/reference/computed
---

<Signature of="batch" />

A write tells everyone at once, before the next line runs. When two signals belong together, that leaves a moment in which one has its new value and the other has not. In a `batch()` there is no such moment. Its writes are stored at once, and the telling waits until its function has returned.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `fn` | `() => void` | Writes signals. It runs at once, and it is not `async` |

## Returns {#returns}

Nothing. If `fn` throws, the writes it made before that are kept and told, and then the error reaches the caller of `batch()`.

## Example {#example}

<Example id="api-batch" />

`Clear` writes three signals, and the search runs once for them. Type in the city field and there is a line for each key, as those are changes of their own.

## Usage {#usage}

### Swap two values {#swap}

Between the two writes of a swap, both signals hold the same value. Press the button in each version and compare the logs:

<Example id="api-batch-swap" />

### Functions of a store that call each other {#nested}

Batches nest, and only the outermost one tells. So a function of a store can batch its own writes, without knowing whether it is called alone or as a part of something larger.

<Example id="api-batch-nested" />

## Caveats {#caveats}

- **The page alone rarely needs it.** Two texts bound to two signals are written once each, batched or not, and the browser paints after both. A batch helps when an effect, a subscriber or a computed that costs something reads more than one of the signals.
- **Reads inside see the new values.** That goes for a computed too, which is worked out again if it has to be.
- **Each signal is told once, with its last value,** in the order the signals were first written. A signal that ends on the value it began with is told as well.
- **A load needs no batch.** An async `computed()` starts one run for the writes that are made together.
- **It ends at an `await`.** An async function returns at its first `await`, and so does the batch. In an `action()`, wait first and batch the writes that follow.

## Common mistakes {#common-mistakes}

What a batch cannot do is wait. The build reports the writes after the `await`, as it would without the batch:

<Example id="api-batch-await" />

A batch in a `computed()` is still a write in a computed (`THANE418`).
