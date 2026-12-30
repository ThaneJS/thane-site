---
title: Templates
description: A template is HTML in an html literal, with expressions in it. What each expression may be, how attributes and spaces behave, and how to share markup.
group: Templates
order: 90
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE404, THANE006, THANE009, THANE433]
comingFrom:
  react: "JSX. Write `class` and `for`, `@click` in place of `onClick`, and close every tag as HTML does."
  vue: "`<template>`, with `${…}` for both `{{ }}` and `:src`. Directives are functions: `when()`, `repeat()`."
  svelte: "The markup of a component, with `${name}` where Svelte has `{name}`, and `when()` for `{#if}`."
  solid: "JSX, or its `html` tag. `when()` and `repeat()` stand in for `<Show>` and `<For>`."
  angular: "The component's template, with `${…}` for `{{ }}` and `[src]`, `@click` for `(click)`, and `when()` for `@if`."
do:
  - "Write HTML as the browser knows it: `class`, `for`, `<div></div>`."
  - "Put any expression in a `${…}`. It is written again when a signal in it changes."
  - "Leave an attribute out by giving it `null`."
  - "Keep markup that is used twice in a `const`, and show it with `${name}`."
dont:
  - "Write `{name}` without the dollar sign, or `:src` and `className`."
  - "Choose between templates with `? :` or `&&`. Use `when()`."
  - "Build a list with `.map()`. Use `repeat()`."
  - "Return a template from a function of your own. Make it a component."
related: [/docs/reference/template-syntax, /docs/guide/conditionals, /docs/guide/lists, /docs/guide/events, /docs/concepts/how-the-compiler-works]
---

The markup of a component is written as HTML inside a tagged literal, `` html`…` ``. Tags, attributes and text are what you know from any page. Each `${…}` marks a place that TypeScript fills in, and that is kept up to date for you.

<Example id="templates-train-ticket" />

The passenger, the coach and the price are texts. `aria-pressed` and a part of the link are attributes. Each is written when what it reads changes, and the heading above them is never touched again.

## Text {#text}

Between two tags a `${…}` shows a value. Any expression will do: a sum, a ternary between two texts, a call of your own function.

| The value | The page shows |
| --- | --- |
| Text or a number | The value |
| `null` or `undefined` | Nothing |
| `true` or `false` | The word |
| A template, a component call, `when()` or `repeat()` | What it renders |
| An object, a promise, a signal without its call | Nothing: the check refuses it |

A value is always shown as text. If a user calls herself `<b>Noor</b>`, that is what the page says, with the angle brackets. Showing HTML that you trust is [a separate step](/docs/recipes/render-trusted-html).

The third row differs from JSX, where `false` shows nothing. For a text that is there only sometimes, write `${late() ? 'Late' : ''}`.

## Attributes {#attributes}

An attribute takes a `${…}` as its whole value, or as a part of it between quotes:

<Example id="templates-room-photo" />

There are three kinds, and the difference shows when the value is `false`:

- **Ordinary attributes**, such as `href`, `aria-label` or `data-id`. The value is written as text, `false` included. `null` and `undefined` leave the attribute out, as `aria-current` does above for all rows but one.
- **Attributes that are on or off**, such as `disabled`, `checked`, `hidden` and `open`. They take a boolean, and `false` switches them off.
- **`value`**, which sets what a field holds. To have the field write back as well, use [`bind:value`](/docs/guide/forms).

`aria-expanded=${open()}` therefore does the right thing: ARIA wants the word `false`, and gets it. Classes and styles have [forms of their own](/docs/guide/classes-and-styles), and `@click` and its relatives are [events](/docs/guide/events).

## Pieces of markup {#fragments}

A template in a `const` is a fragment. It can be used wherever markup goes, as often as you like:

<Example id="templates-shared-pieces" />

`controls` keeps a long template readable. `Delay` comes from another file, and brings the signal that it reads. Each use of it follows that signal.

A fragment takes no arguments. As soon as the same markup is needed with other values, it is [a component](/docs/guide/components). When markup should come from the parent, it is a prop of the type `Fragment`, as in [Pass content into a component](/docs/recipes/pass-content-into-a-component).

## Spaces and line breaks {#whitespace}

You can lay out a template as you like, because line breaks between elements are taken as layout. Spaces on a line are taken as spaces:

| Written | On the page |
| --- | --- |
| `<b>a</b> <i>b</i>`, on one line | A space between the two |
| The same two on lines of their own | No space between them |
| Text or a value on one line, an element on the next | A space between the two |

Two buttons on two lines will touch, then. Give their container a `gap`, or put `&#32;` between them.

> [!WARNING]
> **A formatter can remove a space.**
>
> Prettier breaks a long line at a space between two elements, and what was a space is then a line break. If two elements touch after formatting, use `gap` or `&#32;`, which it leaves alone.

## Characters with a meaning {#escapes}

A template is a JavaScript literal. A backtick or a `${` that should be read as text therefore needs a backslash: `` \` `` and `\${`. HTML has its own rule: write `&lt;` for a `<` that opens no tag. A comment, `<!-- … -->`, is a note to yourself, and the page does not have it.

## Common mistakes {#common-mistakes}

Someone who has written JSX or Svelte for years will type a brace without the dollar sign:

<Example id="templates-jsx-braces" />

The names of attributes and events come along as well. Each has its counterpart in the message:

<Example id="templates-jsx-attributes" />

Ternaries and `.map()` between templates are the other two habits. The message is the `when()` or the `repeat()` to write, as [Conditionals](/docs/guide/conditionals#common-mistakes) and [Lists](/docs/guide/lists#common-mistakes) show.

## Limits {#limits}

- **Markup that a browser would move is refused,** with `THANE009`. A `<div>` in a `<p>` is an example, and so is text straight in a `<table>`: both end up elsewhere on a real page.
- **Names are fixed.** The name of a tag or of an attribute cannot be a `${…}`. Choose with [`when()`](/docs/guide/conditionals).
- **Several attributes at once** cannot be spread from an object. Write each one.
- **Do not rely on the order** in which the expressions of a template run.
- **A component does not show inside an `<svg>`**, since its element is one of HTML. Use a fragment for a shape, or put the component in a `<foreignObject>`.
