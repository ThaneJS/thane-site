---
title: when
heading: when()
description: Shows one of two templates, by a condition, by whether a value is there, or by the state of an async computed.
group: API of thane
order: 150
since: 0.2.0
checked: 2027-01-01
errors: [THANE014, THANE018, THANE019, THANE404, THANE414]
related:
  - /docs/guide/conditionals
  - /docs/guide/loading-data
  - /docs/reference/async-computed
  - /docs/reference/repeat
  - /docs/reference/rules-conditionals-and-lists
---

<Signature of="when" />

`when()` stands in a template and decides what is there. It answers three kinds of question: is it so, is there a value, and how far is the load. What it does not show is not hidden with CSS. It is not on the page.

## Parameters {#parameters}

| Parameter | What it is |
| --- | --- |
| `value` | What decides. A condition (`open()`), a value that may be missing (`user()`), or an async computed itself, without its call (`user`) |
| `then` | A template, a component's call or another `when()`. Or an arrow function that takes the value and returns one of them. The function's parameter is typed without `null`, `undefined`, `false`, `0` and `''` |
| `otherwise` | Left out, nothing shows. Else a template, another `when()` or a component's call |

With an async computed, the third argument is an object:

| Template | Shows |
| --- | --- |
| `loading` | Until there is a value. It may be left out |
| `failed` | When the newest load failed and no loaded value answers what it asked for |

## Returns {#returns}

A `Fragment`. It goes into a template or a `Fragment` prop.

## Example {#example}

<Example id="api-when" />

Write something on the card, untick the box and tick it again. The field is a new element, and the words are still there because they are in a signal.

## Usage {#usage}

### A value that may be missing {#a-value}

Inside the function `train` is a `Train`, so there is no `?.` to write.

<Example id="api-when-value" />

The function is not called while the app runs. The build takes it apart, and each use of `train` reads `chosen()` again. Choose the other train while one is open: three texts change, and the paragraph stays.

### More than two cases {#more-cases}

<Example id="api-when-chain" />

`status` is a function here and not a constant. It is read when a step changes, and TypeScript checks the texts it is compared with.

### The states of a load {#a-load}

Given the async computed itself, `when()` tells loading, failed and loaded apart. While the next value loads, the old one stays, and `loading()` lets you say so. The third book does not exist.

<Example id="api-when-async" />

Without the `failed` template or another read of `error()`, the build stops with `THANE420`. This form is new in 0.3.0, and so are the function with the value and the `otherwise`.

## Caveats {#caveats}

- **What is hidden is gone.** Components in it are destroyed, `onCleanup()` functions run, and an unbound field forgets its text. To keep it all, hide the element with `hidden=${!open()}`.
- **`0` and an empty text are missing values.** `when(count(), …)` shows nothing for zero. Write `count() !== undefined` if zero is an answer. A value that an async computed has loaded always counts as there.
- **The condition is read once for each place that uses it.** Put one that costs something in a `computed()`.
- **After a failed retry, look at `error()`.** If a reload fails for what is already shown, the value stays on the page, and `failed` does not take its place.
- **It belongs between tags.** For one attribute, a `?` with `undefined` does it: `title=${late() ? 'Late' : undefined}`.

## Common mistakes {#common-mistakes}

The second argument is a template, or a function of the value. A function that takes nothing is neither:

<Example id="thane014" />

A branch that is one component is its call, in the function of a value as well. A template around it says nothing more:

<Example id="thane019" />

A prop may hold a signal or be left out. `props.count?.()` would follow a signal that is not there, and `when()` asks for it first:

<Example id="thane018" />

`THANE404` reports a `&&` or `?` that has a template on one side, where `when()` belongs. `THANE414` reports `when(open, …)`, with a plain signal that was not called.
