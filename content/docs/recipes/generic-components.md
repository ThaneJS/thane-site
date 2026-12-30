---
title: Write a generic component
heading: Write a generic component in Thane
description: Give a component a type parameter, so that its callbacks are typed by the items each call passes. One type on the constant does it.
group: TypeScript
order: 1500
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "A function component with a type parameter, `function Picker<T>(props: PickerProps<T>)`."
  vue: "The `generic` attribute of `<script setup lang=\"ts\" generic=\"T\">`."
  svelte: "The `generics` attribute, `<script lang=\"ts\" generics=\"T\">`."
  solid: "A generic function component, `function Picker<T>(props: PickerProps<T>)`, often around `<For>`."
  angular: "A generic class, `class PickerComponent<T>`, whose `input()` is of type `T`."
related: [/docs/guide/typescript, /docs/guide/props, /docs/guide/lists, /docs/recipes/events-from-child-to-parent]
---

A picker shows a list of something and tells you which one was chosen. Written once for rooms and once more for times, it is the same component twice. Written with a type parameter it is one, and TypeScript still knows in `onPick` whether you were given a room or a time.

<Example id="generic-components" />

## How it works {#how-it-works}

1. **The props are generic.** `PickerProps<T>` says that `items`, `id`, `label`, `chosen` and `onPick` are all about the same `T`. The component never asks what a `T` is: it calls `props.id(item)` and `props.label(item)` to find out what it needs.
2. **The constant has the generic type.** `defineComponent()` takes one props type and has no type parameter to hand on. So the constant carries it: `<T>(props: PickerProps<T>) => Fragment` is a function with a type parameter, which is what a component is to its caller.
3. **`any` stays inside.** `defineComponent<PickerProps<any>>` makes the setup accept every list. Inside the component an item is therefore not checked, which is the price of this form. It is one file, and it touches an item only to pass it on.

At the call nothing is written out. TypeScript finds `T` from `items`, and holds the other props to it. In the booking, `label: (item) => item.form` for a room stops the check with a type error, because a room has no `form`.

## Variations {#variations}

### Ask something of the items {#constraint}

When every item has an `id`, say so with a constraint, and the `id` prop is no longer needed. The type of the constant becomes `<T extends { id: string }>(props: PickerProps<T>) => Fragment`, and the list gets `{ key: 'id' }`. A list of items without an `id` is then a type error at the call.

### Let the parent draw the items {#parent-draws}

`label` returns text. It cannot return a template, as a template is compiled where it is written and not where a function hands it over (`THANE403`). When the parent has to decide what a row looks like, let it write the whole list and pass that in as [content](/docs/recipes/pass-content-into-a-component). Such a component needs no type parameter, as it never sees an item.

## Pitfalls {#pitfalls}

- **Keep the declaration in one piece.** The constant with its type has to be the constant that `defineComponent()` is assigned to. With `const Base = defineComponent(…)` and `Picker = Base as …` below it, the build sees a value instead of a component, and reports `THANE403` where you use it.
- **It is a component for templates only.** A generic component cannot be given to `mount()` or to a route, which expect a component with fixed props. Wrap it in a small one that chooses the type.
- **Do not reach for it early.** Two lists that look alike today may differ next month. A `type Item = { id: string; label: string }` that both parents map to is less to read than a type parameter.

## Accessibility {#accessibility}

The buttons are grouped by a `<fieldset>` with a `<legend>`, so "Harbour" is announced as a room. `aria-pressed` says which one is chosen, as the colour alone would not.
