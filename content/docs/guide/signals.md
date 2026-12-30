---
title: Signals
heading: State with signals
description: A signal holds a value and tells the page when it changes. Reading, writing, lists and objects, several writes at once, and which kind to use.
group: State
order: 40
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE414, THANE417, THANE434]
comingFrom:
  react: "`useState`, in one piece: `count()` reads and `count(5)` writes. A read after a write gives the new value."
  vue: "`ref()`, with a call in place of `.value`, in templates too. There is no `reactive()`."
  svelte: "`$state`, but as a function. Objects and arrays are not proxies, so a change is a new value."
  solid: "`createSignal`, with the getter and the setter in one function. There are no stores with proxies."
  angular: "`signal()`. You write with `count(5)`, where Angular has `count.set(5)` and `count.update(…)`."
do:
  - "Read with `count()` and write with `count(5)`, in templates as well."
  - "Write a new array or object: `items([...items(), item])`."
  - "Work out what follows from a signal in a `computed()`, or in the template."
  - "Wrap writes that only make sense together in `batch()`."
dont:
  - "Show the signal itself, `${count}`."
  - "Change a value in place, with `items().push(…)` or `user().name = …`."
  - "Read a signal into a `const` of the setup to show it."
  - "Use a `let` variable for something that the page shows."
related: [/docs/guide/computed, /docs/guide/shared-state, /docs/concepts/reactivity-model, /docs/reference/signal, /docs/reference/rules-signals]
---

A page has state: what was typed, which tab is open, what is in the basket. In Thane every piece of it that can change is held in a signal. Whatever shows a signal is written again when the signal changes, and you write no code for that.

<Example id="counter" />

`count` is the state. The button's text, the sentence below it and the condition all read it, so all three follow a click.

## Read and write {#reading-and-writing}

`signal(0)` makes a signal that holds `0`. It is a function with two uses:

| You write | It means |
| --- | --- |
| `count()` | Read the value |
| `count(5)` | Write a value |
| `count(count() + 1)` | Write one that builds on the present one |

A write takes effect at once. On the next line `count()` gives the new value, and the page shows it already: there is no render to wait for.

The type comes from the first value. When that says too little, write the type yourself: `signal<User | null>(null)`, or `signal<Guest[]>([])`.

In a template, an event can hold the write directly, as `@click=${count(count() + 1)}` does. It runs at each click, not when the page is drawn. [Events](/docs/guide/events) has the other forms.

## Where a read is followed {#where-a-read-is-followed}

Calling a signal reads it anywhere. Only in three places does the reader run again when the signal changes:

- in a `${…}` of a template
- in the function of a `computed()` or a `linked()`
- in the function of an `effect()`

A read in the setup, in a click handler or in `onMount` gives the value of that moment. In a handler that is what you want. In the setup it is often a mistake, and the build looks for it:

<Example id="signals-read-in-setup" />

## Lists and objects {#lists-and-objects}

A signal compares the new value with the old one, and tells nobody when they are the same. For an array or an object, "the same" means the same one in memory. A change is therefore written as a new array, or a new object:

<Example id="signals-guest-list" />

Three patterns cover most of what a list needs: spread to add, `map` to change one, `filter` to remove one. An object works like the guest in `answer()`: `user({ ...user(), name: 'Ada' })`.

Only the array is new. The guests in it that did not change are the same objects, and [a list with a key](/docs/guide/lists) leaves their rows alone.

## Several writes at once {#batch}

Each write is announced as it is made. When two signals belong together, something may see the first new value beside the second old one:

<Example id="signals-swap-stations" />

Swap without a batch, and there is a lookup from Leeds to Leeds. With `batch()` both values are written before anyone is told. Outside such cases you do not need it, as each write only touches what reads that signal.

## Which kind to use {#which-kind}

| The value | Use |
| --- | --- |
| Is set by the user or by your code | `signal()` |
| Follows from other values | [`computed()`](/docs/guide/computed) |
| Starts from another value, and is then edited | [`linked()`](/docs/guide/linked-state) |
| Comes from a server | [an async `computed()`](/docs/guide/loading-data) |
| Never changes | a `const` |

Not everything needs to be state. If a value can be worked out from another, keep the other one and work it out.

## Common mistakes {#common-mistakes}

Leaving out the call is the first mistake that almost everyone makes. In plain TypeScript nothing is wrong with it, so without the check the page would show a function:

<Example id="uncalled-signal" />

The second is changing an array in place. It works in frameworks that wrap arrays in a proxy, and here it tells nobody:

<Example id="signals-changed-in-place" />

## Limits {#limits}

- **There are no deep signals.** `user().address.city` follows `user` as a whole. For parts that change on their own, hold a signal in the object, or use several signals.
- **Handing a signal to other code** that wants a callback is done with `count.subscribe(fn)`, which returns the function that stops it. Inside a component an effect is shorter.
- **Signals that keep setting each other** are stopped with an error in a development build. A production build does not look for that.
- **An effect that itself writes a signal** can run twice for one batch. [Effects](/docs/guide/effects#limits) says how to avoid it.
