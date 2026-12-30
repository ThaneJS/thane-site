---
title: TypeScript
heading: Types in components and templates
description: What the check knows about your templates, and how to type props, handlers, references and signals. Where the editor sees less than the check does.
group: Quality and shipping
order: 250
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE419, THANE203]
keywords: [type check, generics, prop types, event types, strict, tsconfig, tsc]
comingFrom:
  react: "`ComponentProps`, `ReactNode` and `ChangeEvent` have one counterpart each: `Component`, `Fragment` and a typed `currentTarget`."
  vue: "`defineProps<…>()` is `defineComponent<…>()`, and `vue-tsc` is `thane check`."
  svelte: "`$props()` with a type is `defineComponent<…>()`, and `svelte-check` is `thane check`."
  solid: "`Component<Props>` is `defineComponent<Props>()`, and `JSX.Element` is `Fragment`."
  angular: "`input.required<…>()` is a key of the props type. `strictTemplates` is always on."
do:
  - "Write the props as one object type in `defineComponent<…>()`."
  - "Let signals take their type from the first value, and write it out for `null` and `[]`."
  - "Run `thane check` in CI and before a commit. It reads the templates, which `tsc` does not."
  - "Use the function form of `when()` where a value may be `null`."
dont:
  - "Rely on the editor alone: it does not see the types of a template."
  - "Write `!` or `as` to silence the check about a value that may be missing."
  - "Annotate what is inferred, such as the parameter of an inline handler."
related: [/docs/guide/props, /docs/recipes/generic-components, /docs/recipes/typed-routes, /docs/start/editor-setup, /docs/reference/cli]
---

A template is a string to TypeScript, and what stands in its `${…}` could be anything. Thane's check looks inside. It knows which tag and which attribute each value goes to. A date where a text belongs is an error with a line and a column, and so is a handler for the wrong event.

<Example id="typescript" />

One type describes `Fare`: a number, two choices for the seat, a signal, a piece of markup that may be left out, and a function. Both calls are held to it.

## What is checked {#what-is-checked}

| In a template | What is compared |
| --- | --- |
| `${price()}` as content | Is it a text, a number or a template? |
| `disabled=${…}`, `value=${…}` | Does the attribute take this type? |
| `@keydown=${…}` | Does the handler accept a `KeyboardEvent`? |
| `<input ${field}>` | Is the ref one for an input? |
| `bind:value=${email}` | Is it a signal of a string that can be written? |
| `${Fare({ … })}` | Do the props fit, as for any function call? |
| `href="/fares"` | Has the app such a route? |

`thane check` answers all of it without building. `thane dev` and `thane build` run the same check first, and a build stops on an error.

## Props {#props}

The type goes between the angle brackets of `defineComponent`. A `?` makes a prop optional, a union limits it to a few values, and TypeScript reports a wrong call the way it does for a function:

<Example id="typescript-missing-prop" />

Some types have names in Thane:

| The prop | Its type |
| --- | --- |
| A value to show | `number`, `string`, or a type of yours |
| A signal the child reads | `ReadonlySignal<number>` |
| A signal the child also writes | `Signal<number>` |
| Markup | `Fragment` |
| A component | `Component<{ … }>` |

Pass a value with its call, `euros: price()`, and the type is `number`. [Props](/docs/guide/props) explains why it still follows the signal. For a component whose item type is left to the caller, see [Generic components](/docs/recipes/generic-components).

## Events {#events}

In an inline handler there is nothing to write. The event's name gives the type of the event, and the tag that of `currentTarget`. A handler that stands by itself has no tag to learn from, so it says what it wants:

<Example id="typescript-events" />

`KeyboardEvent & { currentTarget: HTMLInputElement }` reads oddly at first. The browser's type of the event leaves open which element it is about, and the second half fills that in. When you do not need the element, `KeyboardEvent` is enough.

## References {#references}

`ref<HTMLInputElement>()` names the element's type, and the check compares it with the tag that the ref stands in:

<Example id="element-refs-wrong-type" />

A plain `ref()` holds an `HTMLElement`, which is enough for `focus()` and `scrollIntoView()`. [Element references](/docs/guide/element-refs) says when `.el` is there. Its type does not mention `null`, so that part is yours to know.

## Values that may be missing {#narrowing}

`chosen()` is a function call, and TypeScript forgets what you learnt from one call by the next. A condition such as `chosen() !== null` therefore does not help a later `chosen().name`. The function form of `when()` does, because it hands you the value:

<Example id="typescript-narrowing" />

In a function, read it once: `const passenger = chosen();` and then ask about `passenger`. What a computed or a page has loaded comes to you in the same way, already without `undefined`.

## Strictness {#strictness}

A project extends the settings that come with the package:

```json title="tsconfig.json"
{
  "extends": "thane/tsconfig.json"
}
```

That turns on `strict`, and beyond it `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns` and `noFallthroughCasesInSwitch`. `isolatedModules` and `verbatimModuleSyntax` are on too, which is why a type is imported with `import type` or `{ type Tea }`.

One option worth adding is `noUncheckedIndexedAccess`. It makes `teas[0]` a `Tea | undefined`, which is what it is when the list is empty.

You can loosen the check for a while, when you bring an existing app over. `--no-strict-type-check` prints the errors of the types as warnings, and builds. Thane's own rules are not affected by it.

## The editor and the check {#editor}

Your editor runs plain TypeScript. It completes props, signals and refs, and it knows nothing about the inside of a template. There, an untyped `e` is `any`, and a wrong attribute gets no red line.

`thane dev` in a terminal beside it closes that gap, as it prints the errors at each save. [Editor setup](/docs/start/editor-setup) has the other pieces, such as colours for the templates.

## Common mistakes {#common-mistakes}

JavaScript turns any object into a text when asked, and `[object Object]` is what a reader then sees. The check asks you to choose the text:

<Example id="typescript-object-as-text" />

A `computed()` that is called with an argument looks like a write, and writes nothing. That is `THANE419`.

## Limits {#limits}

- **`tsc` on its own says less.** It passes files whose templates are wrong. Use `thane check` for the last word.
- **A custom event is `any` until you declare it.** [Custom events](/docs/recipes/custom-events) shows the declaration, which is one for the whole project.
- **Some messages are TypeScript's own.** They name internal types such as `ThaneContent`. The line and the column are what to go by, and [the error pages](/errors) say the rest.
