---
title: Linked state
description: A linked signal starts from another value and can then be written. For edit forms, a selection in a list that changes, and a default that moves.
group: State
order: 70
status: built-in
since: 0.3.0
checked: 2026-12-27
errors: [THANE417]
comingFrom:
  react: "State that is reset with a `key`, or by an effect with `setState`. `linked()` is the reset, declared."
  vue: "A `ref()` with a `watch()` that sets it again."
  svelte: "A `$derived` that you assign to. `linked()` can be written in the same way."
  solid: "A `createSignal` with a `createEffect` that sets it. `linked()` replaces both."
  angular: "`linkedSignal()`, with one function. There is no form with `source` and `computation`."
do:
  - "Start an edit form from its record: `const name = linked(() => user().name)`."
  - "Give it to a field as it is, with `bind:value=${name}`."
  - "Read one part through a `computed()` when only that part should start it again."
dont:
  - "Copy a signal into another one with an effect."
  - "Write `signal(user().name)`, which is right once and never follows."
  - "Use it for a value that nobody edits. That is a `computed()`."
related: [/docs/guide/signals, /docs/guide/computed, /docs/guide/forms, /docs/guide/saving-data, /docs/reference/linked]
---

Some state is not quite yours. An address field starts with the customer's address and is then edited. A computed value follows the customer but cannot be edited, and a signal can be edited but does not follow. A linked signal does both. It starts from a function, takes what you write, and starts over when what the function read has changed.

<Example id="linked-state-delivery" />

Choose the second address, then another customer. The field goes back to the first address of the new one, because the old choice means nothing there.

## Start, write, start again {#start-write-start-again}

`linked(() => addresses()[0] ?? '')` gives an ordinary `Signal`. You read it with a call, write it with a value, bind a field to it, and pass it to a child that writes it.

What is special is the function. It runs once at the start, and again when a signal that it read changes. At that moment its value replaces whatever was written in the meantime.

## An edit form {#an-edit-form}

The most common use is a form for something that exists already:

<Example id="linked-state-edit-contact" />

Two linked signals hold what is typed, and `saved` holds what was last saved. Because both are there, "has anything changed" is a comparison, and Cancel writes the saved values back.

When the record comes from a server, the first value is not there yet. `linked(() => user()?.name ?? '')` starts with an empty field, and takes the name when it has loaded. [Saving data](/docs/guide/saving-data) goes on from there.

## What starts it again {#what-starts-it-again}

Any change of what the function read does, also a change that leads to the same value. For a form that is right: after a save the record is loaded again, and the field shows what the server holds.

It can also be too much. If `name` is read from a `user` whose last visit is written every minute, the field starts over every minute, in the middle of a word. Put a computed in between, which passes on only a different value:

| Written | Starts again when |
| --- | --- |
| `linked(() => user().name)` | `user` is written with any new object |
| `const saved = computed(() => user().name)`, then `linked(() => saved())` | the name is a different one |

A [prop](/docs/guide/props) works in the same way: `linked(() => props.name)` starts again when a signal behind that prop changes.

## Common mistakes {#common-mistakes}

Two signals and an effect do nearly the same, with more code and a moment in which the two disagree:

<Example id="linked-state-copied" />

A shorter mistake is `const name = signal(user().name)`. It reads the name once, at the start, and never again. The build reports that with the same code.

## Limits {#limits}

- **It does not write back.** Editing the field leaves `user` as it was. Saving is a step of its own, which is most often what a form wants.
- **What was written is gone** once the source changes. To keep an unsaved draft, hold it in a plain signal.
- **The function works out a value and writes nothing**, as in a `computed()`.
- **Unlike a computed, it does not wait to be read.** Its function runs at each change of a source, so keep it light.
