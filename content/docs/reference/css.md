---
title: css
heading: css``
description: Writes the styles of a component. They apply inside its own element, and the page gets them once, however many instances there are.
group: API of thane
order: 145
since: 0.2.0
checked: 2026-12-27
errors: [THANE403, THANE405, THANE413, THANE438]
related:
  - /docs/guide/styling
  - /docs/guide/classes-and-styles
  - /docs/reference/register-global-styles
  - /docs/reference/define-component
---

<Signature of="css" />

Styles stand beside the markup they are for, as the `styles` of what a component returns. They are plain CSS with one difference: a rule for `.price` applies inside this component's element and nowhere else. The component next to it can have a `.price` of its own.

## Parameters {#parameters}

The text between the backticks is CSS: nesting, `@media`, `@supports`, `@container`, `@layer`, `@font-face`, `@keyframes` and custom properties are all allowed. Three selectors speak of the component from outside its markup:

| Selector | Matches |
| --- | --- |
| `:host` | The component's own element |
| `:host(.wide)` | That element when it has the class |
| `:host-context(.dark)` | That element when something around it has the class |

`:host-context()` takes one selector, without a comma or a space in it. It looks at what is around the element and never at the element itself, which is what `:host(.dark)` is for.

## Returns {#returns}

The text of the styles, for `styles` or for `registerGlobalStyles()`.

## Example {#example}

<Example id="api-css" />

## Usage {#usage}

### Style the component's own element {#host}

Each component is an element of its own on the page, and `TeaCard` is `<tea-card>`. Inside the component it is `:host`. The parent knows it by its name, which is the place for what the card should not decide itself, such as the space around it.

<Example id="api-css-host" />

### A value that changes {#a-value-that-changes}

Styles are written once for all instances of a component. A number that changes goes into the template as a custom property, and the styles read it.

<Example id="api-css-variable" />

For something that is on or off, `class:lit=${on()}` in the template is shorter still.

### Styles for the whole page {#global}

Fonts, colours and resets belong to nobody. `registerGlobalStyles()` takes them as they are, without a scope:

<Example id="api-css-global" codeOnly />

## Caveats {#caveats}

- **The scope is a class, not a wall.** There is no shadow DOM. A global rule for `button` reaches the buttons of a component, and a parent's rule for `h3` reaches the `h3` of its children. A theme is short that way. In turn, a shared component needs class names that nobody else would pick.
- **A `${…}` in styles is read once,** with the first instance. A signal in it is not followed, and the app has to carry the code that scopes the text. Use a custom property.
- **`@keyframes` belong to the component.** The build puts the component's name before `spin`, there and in each `animation` of the same styles. Two components can each have a `spin` of their own.
- **`@import` is taken out,** with a warning, as browsers ignore it in a stylesheet that a script adds. Put a `<link>` in `index.html`. `@charset` means nothing there, and goes without one.
- **A page has no element of its own.** In the styles of a `definePage()`, `:host` is the `<router-outlet>` it stands in.
- **A longer sheet can be a file.** Write `import styles from './Card.css'` and return `styles`. The text is scoped in the same way.

## Common mistakes {#common-mistakes}

A component's element has the component's name, and no class of that name. A rule for `.price-tag` therefore matches nothing, and the build has a warning for it:

<Example id="thane438" />

`THANE405` reports a stylesheet that is one of two, chosen by `?` or `&&`: write both sets of rules in one, and choose on the element with `class:compact=${…}`. A stylesheet in a `let` is `THANE403`, and `css` imported under another name is `THANE413`.
