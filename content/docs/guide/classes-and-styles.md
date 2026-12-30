---
title: Classes and styles that change
heading: Classes and inline styles
description: Switch a class on and off, choose between several, and set a width or a colour from a signal. With the choice between a class and a style.
group: Templates
order: 100
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE017]
comingFrom:
  react: "`className` with a helper such as `clsx`. A `style` is text here, and not an object."
  vue: "`:class=\"{ active: open }\"` is `class:active=${open()}`. `:style` is a `style` with a value in it."
  svelte: "`class:active={open}` is the same with a dollar sign and a call. `style:width` is `style=\"width: …\"`."
  solid: "`classList`, with one attribute for each class. A `style` is text here, and not an object."
  angular: "`[class.active]=\"open()\"` is `class:active=${open()}`, and `[style.width.%]` is a `style` with a value in it."
do:
  - "Toggle a class with `class:active=${open()}`."
  - "Put the look in the stylesheet, and let the template choose the class."
  - "Set numbers that have no fixed steps in `style`, one property at a time."
  - "Hand a value to a stylesheet through a custom property: `style=\"--hue: ${hue()}\"`."
dont:
  - "Combine `class:active` with `class=${…}` on one element."
  - "Give `style` an object."
  - "Join class names by hand for a single condition."
related: [/docs/guide/styling, /docs/guide/templates, /docs/recipes/animate-with-css, /docs/recipes/dark-theme, /docs/recipes/utility-css]
---

A chosen seat is filled, a field with a mistake is red, a bar is as long as its value. What changes in each case is a class or an inline style, and a template can set both from a signal. How the classes themselves are written is the topic of [Styling](/docs/guide/styling).

<Example id="classes-and-styles-seats" />

## One class, on or off {#toggle}

`class:chosen=${…}` adds the class `chosen` while the condition holds, and removes it when it does not. An element can have several, and the static `class="seat"` stays out of it. Whatever comes after the colon is the name of the class.

The condition is read as JavaScript reads any condition, so a count works as it is: `class:unread=${messages().length}`.

In a list only the rows whose answer has changed are written. Choosing a seat above touches that seat.

## One of several {#one-of-several}

When a value names the class, put it in the attribute:

| Written | For |
| --- | --- |
| `class="badge ${status()}"` | A fixed class and a changing one |
| `class=${wide() ? 'grid-3' : 'grid-1'}` | One of two |
| `class:done=${done()} class:late=${late()}` | Conditions that have nothing to do with each other |

The first two write the whole attribute each time. That is why they cannot be combined with the third on the same element.

## Styles {#styles}

A class is right as long as the looks can be counted. For a width, a position or a colour that is worked out, use `style` and put the value where it belongs:

<Example id="classes-and-styles-budget" />

The unit stands in the template, right behind the value: `width: ${share()}%`. With several properties, as in `style="left: ${x()}px; top: ${y()}px"`, each is written on its own. Moving sideways then leaves `top` alone.

The colour of the bar is a class, since it has two states. The width is a style, since it has any number of them.

## A value for the stylesheet {#custom-properties}

Sometimes one value decides about a border, a background and a text colour. Give it a name of its own as a custom property, and let the stylesheet do the rest:

<Example id="classes-and-styles-theme-swatch" />

`--hue` is set once, on the `article`. Three rules read it, and so could rules for `:hover`, for a pseudo-element or for a media query, which an inline style cannot reach.

## Common mistakes {#common-mistakes}

`class=${…}` writes every class of the element, and would wipe out a class that a toggle has set. The build does not let the two meet:

<Example id="classes-and-styles-both-forms" />

`style=${{ color: 'red' }}` comes from React, and is a type error. Write `style="color: red"`, with a `${…}` where the value changes.

## Limits {#limits}

- **There is no form for a list or an object of classes.** `class=${names().join(' ')}` takes an array of your own.
- **An inline style with `!important`** beside a value is written as a whole each time, and so is one with a `${…}` that holds a declaration, such as `${extra()}`.
- **In a list, a style that reads the row's item** is written as a whole too. You see no difference, unless other code changes the same element's style.
- **Showing and hiding** is not a matter of classes. Use [`when()`](/docs/guide/conditionals), or `hidden=${…}` to keep the element.
