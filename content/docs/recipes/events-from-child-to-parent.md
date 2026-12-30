---
title: Events from child to parent
heading: Send events from a child to its parent in Thane
description: Pass a function as a prop and call it in the child's handler. The parent keeps the data and decides what a click means.
group: Components
order: 120
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [emit, callback prop, output, lift state up, child to parent communication]
comingFrom:
  react: "The same: a callback prop, `onQuantity={(n) => …}`."
  vue: "`defineEmits()` and `emit('quantity', n)`, with `@quantity` in the parent. `v-model` is a prop that holds the signal."
  svelte: "A callback prop from `$props()`. `createEventDispatcher` did this before Svelte 5, and `$bindable` is a signal prop."
  solid: "The same: a callback prop, `props.onQuantity(n)`."
  angular: "`output()` or `@Output()` with an `EventEmitter`, and `(quantity)` in the parent. `model()` is a signal prop."
related: [/docs/guide/props, /docs/recipes/custom-events, /docs/guide/shared-state]
---

The basket holds the numbers. A line shows one of them, and says so when somebody asks for more.

<Example id="events-from-child-to-parent" />

Press **+** until it stops at six. The line asked for seven, and the basket said no: the rule is in one place, whichever button the wish came from.

## How it works {#how-it-works}

### The child's props name what can happen {#name-it}

`onQuantity: (quantity: number) => void` is a prop like any other. The type tells the parent what it gets, and a call without the function does not build. Name it after what the visitor wants, and not after the click that said so.

### The child calls it {#call-it}

`less` and `more` work out the number and pass it on. They change nothing themselves. For `Remove` the call stands in the template: `@click=${props.onRemove()}` runs on the event.

### The parent answers by changing its state {#answer}

`line.quantity(Math.min(quantity, 6))` writes a signal. The child was given `quantity: line.quantity()`, so its number follows, and so does the total.

## Variations {#variations}

### Hand over the signal {#signal-prop}

A field, a switch or a stepper has one value and writes it. Give it the signal, and there is no function to pass:

<Example id="events-from-child-to-parent-signal" />

The parent loses its say, because the child writes without asking. That is right for a number of guests, and wrong for a basket with a limit.

### An optional function {#optional}

Declare `onRemove?: () => void` and call `props.onRemove?.()` in the handler. A parent without a use for it leaves it out.

### Skip the levels between {#further-up}

When the listener is three components up, passing a function through each of them is noise. A [store](/docs/guide/shared-state#stores) that exports the function is one way out, and a [custom event that bubbles](/docs/recipes/custom-events) is the other.

## Pitfalls {#pitfalls}

**A reference gets the event.** In `@click=${props.onPick}` the function is the listener itself, so its argument is the `PointerEvent`. The type check notices, as long as the function's parameter is typed:

<Example id="events-from-child-to-parent-reference" />

**The child must not change what it was given.** The build reports a change in place of what a signal holds, which is `THANE434`. It does not follow the object through a prop. A child with `props.line.quantity++` builds, and nothing on the page moves.

**Give a row's child values that stay the same.** `BasketLine({ line })` with a plain object is mounted again for each new object, and the button that was pressed loses the focus. The example keeps each quantity in a signal, so the line stays and only its number changes. [Lists](/docs/guide/lists) has the rule.

## Accessibility {#accessibility}

Three buttons a line that all say "−", "+" and "Remove" are a riddle when they are read out of context. Each has an `aria-label` with the name of the tea. When a row removes itself, the focus was on a button that no longer exists: move it to the next row or to the heading, as in [Manage focus](/docs/recipes/manage-focus).
