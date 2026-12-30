---
title: Default prop values
heading: Give a prop a default value in Thane
description: Mark the prop as optional in its type, and write the default with `??` at the place that reads it. It stays right when the parent's value changes.
group: Components
order: 100
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [defaultProps, optional props, fallback value, optional input]
comingFrom:
  react: "A default in the destructured parameter, `function Badge({ unit = 'tins' })`. `defaultProps` did this before."
  vue: "`withDefaults(defineProps<Props>(), { unit: 'tins' })`, or a default in the destructured `defineProps()`."
  svelte: "A default in the destructured props: `let { unit = 'tins' } = $props()`."
  solid: "`mergeProps({ unit: 'tins' }, props)`."
  angular: "The first argument of the signal input, `unit = input('tins')`, or a value on the `@Input()` field."
errors: [THANE417]
related: [/docs/guide/props, /docs/recipes/pass-content-into-a-component, /docs/recipes/events-from-child-to-parent]
---

Leave a prop out where the usual value will do, and name it where it will not. The badge below has one prop that is required and three that are not.

<Example id="default-prop-values" />

Sell two tins of sencha. The badge changes its colour and its words at five, which is the limit that nobody passed.

## How it works {#how-it-works}

### Say in the type what may be left out {#optional-type}

A question mark makes a prop optional: `unit?: string`. The type of `props.unit` is then `string | undefined`, so TypeScript asks you for the case without a value. A call that forgets `left`, which has no question mark, does not build.

### Write the default where the value is read {#where-it-is-read}

`${props.unit ?? 'tins'}` is a binding of the badge. It reads the prop each time it runs, so a parent that passes a signal's value is followed, and the default comes back when that value becomes `undefined`.

### Give a default a name when it is used twice {#a-name-for-it}

The limit of the badge is in its colour and in its text. `const low = computed(() => props.low ?? 5)` says it once, and both places call `low()`. For one place, the `??` alone is shorter.

## Variations {#variations}

### A default for content {#default-content}

A prop of the type `Fragment` holds markup from the parent. Its default is the last argument of a `when()`:

<Example id="default-prop-values-content" />

### Defaults from outside the component {#from-a-store}

A default that the visitor can change is no constant, and can be a signal of a store: `props.unit ?? preferredUnit()`. The binding follows both, and the prop wins when there is one.

## Pitfalls {#pitfalls}

**A default in the parameter is read once.** This form comes from other frameworks. The setup runs a single time, so the variables it makes keep the first value, and the build refuses to show one:

<Example id="default-prop-values-destructured" />

**`||` is not `??`.** `props.low || 5` turns a limit of `0` into five, and an empty text into the default. `??` steps in for `undefined` and `null` alone.

**A spread loses defaults.** In `{ unit: 'tins', ...props }`, a parent that passes `unit: undefined` overwrites the default with nothing. That happens as soon as the value comes from a signal or a record with gaps.
