---
title: Computed values
description: A computed value is worked out from signals and stays right when they change. How to write one, when it runs, and what must not be in it.
group: State
order: 50
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE418, THANE419, THANE431, THANE432]
comingFrom:
  react: "`useMemo`, without the list of dependencies. What the function reads is what it follows."
  vue: "`computed()`. It cannot be written: for a value that can, use `linked()`."
  svelte: "`$derived` and `$derived.by`, always with a function."
  solid: "`createMemo`. As a plain function in a template is followed too, you need it less often than you may think."
  angular: "`computed()`, read in the same way."
do:
  - "Keep the smallest state, and work the rest out: a total, a count, a filtered list."
  - "Declare a computed after the ones that it reads."
  - "Return a new value from the function, and change nothing else in it."
dont:
  - "Write a signal inside a computed. Return the value instead."
  - "Keep a total in a signal of its own and update it by hand."
  - "Create signals inside a computed."
  - "Sort an array of a signal in place. Use `toSorted()`, or copy it first."
related: [/docs/guide/signals, /docs/guide/linked-state, /docs/guide/loading-data, /docs/reference/computed, /docs/concepts/reactivity-model]
---

An invoice has hours and a rate. The net amount, the tax and the total follow from them. Keep those in signals too, and you have five values to hold in agreement by hand. A computed value is the other way: you write down once how it follows from others.

<Example id="computed-invoice" />

Change either field. Three computed values and three cells of the table follow, and no code says which.

## Write one {#write-one}

`computed()` takes a function and gives you something that you read like a signal, with a call. It follows every signal and every other computed that the function read. Nothing is declared, and the list cannot go stale.

Only what a run has read counts. A signal in a branch that was not taken is followed from the first run that takes that branch.

<Example id="computed-book-search" />

Here the list is derived, and so is the number of books shown. The state is what the reader typed and one tick. This is worth looking for in your own components: a filter, a selection or a sort order is state, and the filtered or sorted list seldom is.

## Computed, or a function {#computed-or-function}

A plain function that reads signals is followed in a template as well. `const isLong = () => note().length > 200` needs no computed to be right.

The difference is the work. A function runs in each place that uses it, every time. A computed runs once for all its readers and keeps the value until something it read has changed. Take a function for a comparison or a bit of text. Take a computed for a value that is used in several places, that other values build on, or that costs something to work out.

There is one more reason for a computed. It tells its readers only when its value is a different one. An effect that should run when a basket goes from empty to not empty reads `computed(() => basket().length > 0)`, and is left alone by the second and third item.

## When it runs {#when-it-runs}

It works out its first value when it is created. After that it depends on whether anything follows it:

- **Shown on the page, or followed by an effect:** it runs when a signal it read changes.
- **Followed by nobody:** it only runs when it is read, and only if something changed since.

Either way a read gives the present value, inside a `batch()` too. You cannot catch it out of date.

A computed that a setup creates ends with the component. One in [a store](/docs/guide/shared-state) stays for as long as the page does.

## When the value is loaded {#async}

Give `computed()` an `async` function, and it becomes the way to load data: it has a `loading()` and an `error()`, and cancels a request that is no longer wanted. That is a topic of its own, in [Loading data](/docs/guide/loading-data).

## Common mistakes {#common-mistakes}

A computed answers a question, and asking must change nothing. The build refuses a write inside one:

<Example id="computed-writes-a-signal" />

The first value is worked out on the spot, so everything it needs has to exist by then:

<Example id="computed-before-its-source" />

Sorting is a hidden write too. `scores().sort()` sorts the array that the signal holds, in place, and is refused with `THANE434`. The book list above can use `sort()` because `filter()` has made a new array.

## Limits {#limits}

- **It cannot be written.** The build refuses `total(5)`, with `THANE419`. A value that starts from a computation and is then changed is a [linked signal](/docs/guide/linked-state).
- **A new array is a new value** each time the function runs, even with the same items in it. Readers run again, though a list with keys touches no row that is the same.
- **An error stays.** When the function throws, each read throws that error until something it read has changed.
- **A write that hides two calls deep** gets past the build. A development build throws when it happens.
