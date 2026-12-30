---
title: html
heading: html``
description: Writes the markup of a component. The build compiles it, so each value in it updates one place on the page and there is nothing to parse.
group: API of thane
order: 140
since: 0.2.0
checked: 2026-12-27
errors: [THANE006, THANE009, THANE403, THANE404, THANE405, THANE413, THANE414]
related:
  - /docs/guide/templates
  - /docs/reference/template-syntax
  - /docs/reference/when
  - /docs/reference/fragment
  - /docs/reference/rules-templates
---

<Signature of="html" />

`html` marks a template: the markup of a component, with a `${…}` wherever something comes from your code. It looks like a function that builds a string, and it never does. The build reads the template and replaces it with the markup and one small update for each value that can change.

## Parameters {#parameters}

What a `${…}` takes depends on where it stands:

| Place | Written | Takes |
| --- | --- | --- |
| Between tags | `<p>${name()}</p>` | A text, a number or a boolean, which show as text. `null` and `undefined` show nothing. Also a fragment, a component's call, `when()` and `repeat()` |
| Attribute | `href=${link()}` | A text, a number or a boolean. `null` and `undefined` leave the attribute out |
| Part of an attribute | `class="tag ${kind()}"` | A text, a number or a boolean, joined with the text around it |
| Boolean property | `disabled=${full()}` | A boolean, or nothing |
| Event | `@click=${open(true)}` | An expression, which is the body of the handler, or a function |
| Class | `class:lit=${on()}` | A condition, for one class |
| Field | `bind:value=${draft}` | A signal, without its call |
| Alone in the tag | `<input ${field}>` | A `ref()` |

The complete list, with the event modifiers, is in the [template syntax](/docs/reference/template-syntax).

## Returns {#returns}

A `Fragment`, which only a template, a prop or a component's `return` can take. There is nothing to read from it, and no element in it.

## Example {#example}

<Example id="api-html" />

Three bindings read `on()`, and a click updates those three. The function around them does not run a second time.

## Usage {#usage}

### Set an attribute, or leave it out {#attributes}

An attribute such as `aria-current` should be missing where it does not apply. Give `undefined` for that. An empty text or `false` would be written into the page.

<Example id="api-html-attributes" />

### Use one piece twice {#a-piece}

A template can stand in a `const`, and that `const` in other templates. Each use is a copy of its own, bound to the same signals.

<Example id="api-html-fragment" />

### Draw with SVG {#svg}

Tags inside an `<svg>` are made as SVG, in a `repeat()` too, and take bindings like any other.

<Example id="api-html-svg" />

## Caveats {#caveats}

- **A value is text, never markup.** `<b>` in a signal shows as those three characters, whoever wrote it.
- **A line break between two elements is no space.** The template drops it, as it drops the indentation. Where two buttons or words need a gap, write a space on the same line or use CSS.
- **It is compiled where it stands.** So a template is in a `const`, in the `return` of a component, or in the call of `when()`, `repeat()` or a component. A function cannot build one, and neither can a loop.
- **Import it by its own name.** The build looks for `html` from `thane`, so `import { html as h }` is refused. In 0.2.0 it was a global, and the import is new since then.

## Common mistakes {#common-mistakes}

In JSX a condition in the markup is a `?` between two pieces. A template does not take a piece of markup as a value, and has `when()` for this:

<Example id="thane404" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE006` | `onclick=${…}`, `className`, `v-if` | `@click=${…}`, `class`, `when()` |
| `THANE009` | `<div />`, `<Badge />`, a `<div>` in a `<p>` | `<div></div>`, `${Badge()}`, markup that the browser leaves as it is |
| `THANE403` | A template in a `let` or an object, or one that a function returns | A `const`, or a component |
| `THANE405` | A `const` that is one of two templates, chosen by `?` or `&&` | Both of them in a `when()` |
| `THANE413` | `html` under another name, or as `thane.html` | `import { html } from 'thane'` |
| `THANE414` | `${name}`, the signal without its call | `${name()}` |
