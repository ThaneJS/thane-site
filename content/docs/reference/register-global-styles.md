---
title: registerGlobalStyles
heading: registerGlobalStyles()
description: Adds styles to the whole document, without a scope. For design tokens, the body, a reset, and view transitions.
group: API of thane
order: 216
since: 0.2.0
checked: 2026-12-27
errors: [THANE438]
related:
  - /docs/guide/styling
  - /docs/recipes/dark-theme
  - /docs/reference/css
  - /docs/reference/view-transition
---

<Signature of="registerGlobalStyles" />

The styles of a component are for its element and what is inside it. That leaves a few rules without a home: the variables every component reads, the `<body>`, headings that look the same everywhere. These go to the document, from the entry file.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `...styles` | `string[]` | One or more texts of CSS, written with `css`. They apply in the order they are given |

## Returns {#returns}

Nothing. The styles stay for as long as the page does.

## Example {#example}

<Example id="api-register-global-styles" />

The variables are set on `:root` and read in the component with `var(--special)`. Nothing has to be passed down for that, because custom properties are inherited.

## Usage {#usage}

### Two themes and one switch {#theme}

Keep the names of the variables and change their values. The component sets an attribute on the `<html>` element, and only the global styles know what a theme looks like.

<Example id="api-register-global-styles-theme" />

### What sits above the page {#view-transition}

`::view-transition` and its parts belong to the document. A component's styles cannot name them, so the rule that stops the animation for people who asked for less movement is a global one.

<Example id="api-view-transition" />

## Caveats {#caveats}

- **A text is added once.** The same styles registered twice, for instance by two entries of one page, are one style sheet.
- **They are not removed.** There is no opposite call. For styles that come and go, change an attribute or a class that a rule asks for.
- **`:host` means nothing here.** It is a part of component styles. Use the name of the element, or a class you gave it.
- **An import alone adds nothing.** Styles in a module of their own are registered where `registerGlobalStyles()` is called. What is never registered is left out of the build.

## Common mistakes {#common-mistakes}

During development, a component's element has a class made of its name. It looks usable from global styles, and production has another one:

<Example id="thane438" />
