---
title: Props
description: Pass values, signals, functions and markup from a parent to a child, with types. When a prop follows the parent, and when it does not.
group: Components
order: 20
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE417, THANE018]
comingFrom:
  react: "Props, but read as `props.name` where they are used. Destructuring them in the body reads each one once."
  vue: "`defineProps()`. There is no `defineModel()`: a child that writes takes the signal itself as a prop."
  svelte: "`$props()`, without the destructuring. A signal prop does what `$bindable()` does."
  solid: "`props`, with the same rule about destructuring. The build reports it here, so there is no `splitProps()`."
  angular: "`input()` and `model()`. An `output()` is a prop that holds a function."
do:
  - "Type props in the generic: `defineComponent<{ title: string }>(({ props }) => …)`."
  - "Read a prop where it is used, as `props.title`, or in a `computed()`."
  - "Pass a value that follows a signal as an expression: `Total({ sum: sum() })`."
  - "Pass the signal itself, without the call, when the child writes it."
dont:
  - "Take props apart in the setup: `const { title } = props`."
  - "Copy a prop into a signal with an effect. Use `linked(() => props.title)`."
  - "Type a prop as `any`. The build cannot tell a signal from a function then."
  - "Spread an object of props when the child has state worth keeping."
related: [/docs/guide/components, /docs/recipes/events-from-child-to-parent, /docs/recipes/default-prop-values, /docs/recipes/pass-content-into-a-component, /docs/guide/typescript]
---

A child component knows nothing about its parent. What it shows and what it may change are handed to it as props, in the object that the parent calls it with. The type in `defineComponent<…>()` says what that object holds, and TypeScript checks every call against it.

<Example id="props-reading-progress" />

`Progress` takes a string and two numbers. The parent passes `page: page()`, and the child still moves when the button is clicked.

## A value that follows its signal {#values-that-follow}

A setup runs once, so how does a plain number change inside the child? The compiler sees that `page()` reads a signal, and passes the prop as a getter. Each time the child reads `props.page`, it gets the value of that moment. Whatever read it follows the parent's signal: a text, an attribute, a `when()`, or a `computed()` as here.

So the type of a prop is the type of what you show, `page: number`. The child does not need to know whether the parent keeps it in a signal, works it out or typed it in by hand. In the example, `title` is a fixed string, and is passed as one.

A function of your own that reads a signal counts as well, also with an argument. With `quantityOf(tea.id)` for the value of a prop, the child follows the signal that `quantityOf` reads.

The rule that comes with it is short: **read a prop where you use it.** A setup that puts one into a variable has read it once.

## Hand over something to call {#functions}

Data flows down, and a function is how a child answers. The child calls it and the parent decides what that means:

<Example id="props-order-line" />

`onRemove` is such a function. The line knows that its button was clicked, and the order knows that this means "take the bread out". [Events from child to parent](/docs/recipes/events-from-child-to-parent) has more on names and arguments.

## Hand over the signal itself {#signal-props}

`amount` in the same example is a signal, passed without its call: `amount: loaves`. The child reads it with `props.amount()` and writes it with `props.amount(…)`, and both sides hold the same state.

| The child | Type of the prop | The parent passes |
| --- | --- | --- |
| Shows a value | `number` | `amount: loaves()` |
| Reads a signal, and hands it on or subscribes | `ReadonlySignal<number>` | `amount: loaves` |
| Changes the value | `Signal<number>` | `amount: loaves` |
| Reports that something happened | `() => void` | `onRemove: () => …` |

The first row is the usual one, and the last is the safest way for a child to cause a change, as the parent keeps control. A `Signal` prop is right for a child that is a field: a stepper, a slider, a rating. A `computed()` cannot be passed where a `Signal` is asked for, because it cannot be written.

## Start from a prop, then edit {#start-from-a-prop}

An edit form starts from the name it was given, and then holds what is typed. Neither a prop nor a signal does that alone. A linked signal does: `const draft = linked(() => props.name)` can be written, and starts again when the parent passes another name. See [Linked state](/docs/guide/linked-state).

## Optional props and markup {#optional-and-markup}

A `?` in the type makes a prop optional, and `??` gives its default where it is read: `${props.size ?? 'Medium'}`. [Default prop values](/docs/recipes/default-prop-values) covers defaults that are used in several places.

A prop of the type `Fragment` takes markup, which the parent writes as an `html` template and the child places with `${props.footer}`. That is how a dialog or a card gets its content, and [Pass content into a component](/docs/recipes/pass-content-into-a-component) shows it.

## Common mistakes {#common-mistakes}

Destructuring is the habit that costs most. It reads every prop at once, before anything has changed:

<Example id="props-taken-apart" />

A function or a signal may be taken out of `props`, since the variable then holds the thing to call: `const { onRemove } = props` is fine.

Passing `count: amount` where the child wants a `number` is a type error, `Type 'Signal<number>' is not assignable to type 'number'`. Your editor underlines it as you type.

## Limits {#limits}

- **Spread props are not followed one by one.** `Card({ ...options() })` gives the child all its props again when a signal in there changes. If one of them is a new value, the child is mounted again and its state starts over. Write the props out to keep it.
- **Children in a list** that are given the row's item as a prop are mounted again when that item is replaced by a new object. [Lists](/docs/guide/lists#rows-that-are-components) says how to keep them.
- **A prop is read-only.** Assigning to `props.page` is a type error.
- **There is no context.** A prop that travels through five components is better as [a store](/docs/guide/shared-state) or [passed around them](/docs/recipes/pass-state-deep).
