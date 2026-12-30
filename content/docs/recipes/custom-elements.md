---
title: Use and make custom elements
heading: Custom elements with Thane
description: Write a web component in a template, with its attributes and events. And the other way round, put a Thane component into a tag for any page.
group: Working with other code
order: 1910
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "Custom elements in JSX, which pass props as properties since React 19."
  vue: "`compilerOptions.isCustomElement`, and `defineCustomElement` for the other way."
  svelte: "The tag in the markup, and `<svelte:options customElement=\"…\" />` for the other way."
  solid: "The tag in JSX with `attr:` and `on:`, and `solid-element` for the other way."
  angular: "`CUSTOM_ELEMENTS_SCHEMA`, and `createCustomElement` from `@angular/elements` for the other way."
related: [/docs/recipes/use-a-dom-library, /docs/recipes/embed-in-a-page, /docs/recipes/custom-events, /docs/reference/mount]
---

A custom element is a tag that somebody has taught the browser. To Thane it is an element like `<p>`: you write it in the template, bind its attributes and listen to its events.

<Example id="custom-elements" />

`<brew-timer>` was written without Thane. Move the slider and its attribute changes, let it brew and it sends an event.

## How it works {#how-it-works}

**An import makes the tag known.** `import './elements/BrewTimer.js'` runs the file, and the file calls `customElements.define()`. For a package it is the same line with the package's name.

**Attributes are bound as usual.** `seconds=${seconds()}` writes the attribute each time the signal changes, and the element hears of it in its `attributeChangedCallback()`.

**Events are bound by their name.** `@brewed` listens for `brewed`. TypeScript cannot know what a package puts in `event.detail`, so its type is `any`. Name the type in the handler if you want it checked.

No option has to be set for the tag. A name with a hyphen is a custom element, and Thane does not complain about one that it has not heard of.

## Variations {#variations}

### Your component as a tag {#make-one}

The other direction needs a class of a few lines. It mounts the component when the browser puts the tag on a page, and unmounts it when the tag goes:

<Example id="custom-elements-define" />

The page around it is a Thane component here, but it could be plain HTML or another framework. Three things cross the border:

- **An attribute is turned into a signal.** `stars` is one prop that changes while the component is there, so the class keeps a signal and writes it in `attributeChangedCallback()`. `label` does not change, and is passed as the text it is.
- **An event goes out.** The component calls `onPick`, as it would with any parent. The class sends a `CustomEvent` with `bubbles: true`, so that a page can listen further up.
- **`unmount()` ends the component** when the element is removed. Effects stop and `onCleanup()` runs.

Build it as a script of its own with `thane build --prod --entry ./src/elements/TeaRating.ts --no-hash-file-names`, and a page needs a `<script type="module">` and the tag.

### An object for an element {#properties}

Attributes hold text. An element that wants an object takes it as a property, which is set through a [ref](/docs/guide/element-refs):

```ts unchecked="a part of a component, for an element that is not defined here"
onMount: () => {
  effect(() => {
    table.el.rows = rows();
  });
};
```

## Pitfalls {#pitfalls}

- **An import of a class alone disappears.** `import { BrewTimer } from './elements/BrewTimer.js'` that is used only as a type is taken out by the build. Then nothing defines the tag, and it stays empty without an error. Write the import without names.
- **`define()` works once for each name.** Two builds on one page that both define `tea-rating` make the second one throw. Ask `customElements.get('tea-rating')` first.
- **There is no shadow DOM in a Thane component.** Styles of the page reach what your tag contains. If that must not happen, call `this.attachShadow()` in the class and mount into an element inside it. The component's styles are then in the document and not in the shadow root, so they have to be brought there too.

## Accessibility {#accessibility}

A tag that you make up has no role. In the rating, real buttons inside a `<fieldset>` say what they are, and each has a label with its number. For an element that is a control itself, set the role and the keyboard handling in the class.
