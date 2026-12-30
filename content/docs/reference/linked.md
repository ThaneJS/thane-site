---
title: linked
heading: linked()
description: Makes a signal that starts from other state, can be written, and starts again when that state changes. For form fields and selections.
group: API of thane
order: 115
since: 0.3.0
checked: 2026-12-27
errors: [THANE417, THANE418]
related:
  - /docs/guide/linked-state
  - /docs/reference/signal
  - /docs/reference/computed
  - /docs/guide/forms
---

<Signature of="linked" />

A name field shows the customer that was loaded, and then it belongs to the person who types in it. A `computed()` cannot be typed into, and a `signal()` does not hear of the next customer. For this there is `linked()`. It holds what its function gives, takes writes like any signal, and starts over when a signal the function read has changed.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `derivation` | `() => T` | Works out the value to start from. The signals it reads are the ones that make it start again. It writes no signal |

## Returns {#returns}

A `Signal<T>` with one more member, `dispose()`. Whatever takes a signal takes it: `bind:value`, `bind:checked`, a prop that a child writes. After `dispose()` it is a plain signal that keeps the value it has.

## Example {#example}

<Example id="api-linked" />

Type over the name and choose the other customer: the field starts from that name. Choose the first one again, and what you typed is gone, since nothing saved it.

## Usage {#usage}

### A selection that depends on another {#a-selection}

The ways to deliver depend on the country. When it changes, the way that was chosen may no longer exist, and the first of the new ones is selected in the same moment.

<Example id="api-linked-selection" />

### Start over for one part of an object {#one-part}

Any change of a source starts it over, whether or not the function's result differs. That matters for an object that is written often, or loaded again. Read the part you mean through a `computed()`, which changes when that part does.

<Example id="api-linked-part" />

### A draft of a prop {#a-prop}

A child may not write its props. It can link to one, let the user edit the draft, and hand it back through a function when it is done.

<Example id="api-linked-prop" />

## Caveats {#caveats}

- **A source that is written with its own value has not changed.** The draft stays. A new object with the same content is a change, and a load that runs again gives one.
- **Its function runs when a source changes, read or not.** A computed can wait for a read. A linked signal has to drop what was typed at that moment, so keep the function short.
- **It is never behind.** In a `batch()`, a read after the source was written gives the new value, and a write made after the source's stays.
- **An error at the start is yours to catch.** A function that throws as `linked()` is called throws from there. Later on, the signal keeps its value and the error is reported to the page.
- **It has an owner.** Made in a setup, it stops following its sources with the component. In a module, that is what `dispose()` is for.

## Common mistakes {#common-mistakes}

Before there was `linked()`, this was a signal and an effect that keeps it up to date. Between the change and the effect the two disagree, and a reader of the code has to find the second write:

<Example id="thane417-effect" />

The same code, `THANE417`, reports `signal(customer().name)` in a setup, which reads the name once and never again. A derivation that writes another signal is `THANE418`, as in a computed.
