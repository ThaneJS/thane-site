---
title: Components
description: A component is a function that runs once and returns a template. How to write one, mount it, give it styles, and use one inside another.
group: Components
order: 10
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE400, THANE408, THANE409, THANE412]
comingFrom:
  react: "A function component. Its body runs again on each render, where a Thane setup runs once for each instance."
  vue: "A single-file component, or `defineComponent()` with a `setup()` that returns a render function."
  svelte: "A `.svelte` file. In Thane a component is a `const` in a `.ts` file, and a file can hold several."
  solid: "A component function that also runs once. The template is `html` in place of JSX."
  angular: "A class with `@Component`. The selector comes from the name, and there is no `imports` array."
do:
  - "Export a component where you declare it: `export const OfferCard = defineComponent(…)`."
  - "Call a child in the template: `${OfferCard({ name, price })}`."
  - "Return the template alone, or an object with `template`, `styles` and `onMount`."
  - "Choose what to show inside the one template, with `when()`."
dont:
  - "Write a child as a tag, `<OfferCard />`."
  - "Return early from a setup, or make the setup `async`."
  - "Use `export default`, a class, or a component held in a `let`."
  - "Expect the setup to run again when a signal or a prop changes."
related: [/docs/guide/props, /docs/guide/lifecycle, /docs/guide/styling, /docs/reference/define-component, /docs/recipes/pass-content-into-a-component]
---

Components cut a page into parts that you can name, reuse and think about one at a time. In Thane each is a setup function that is given to `defineComponent()`. It creates the state that the part needs and returns the markup that shows it.

<Example id="components-museum-questions" />

`Questions` mounts `Question` three times. Each call makes an instance of its own, so opening one answer leaves the others as they are.

## The setup runs once {#the-setup}

The function that you pass to `defineComponent()` is the setup. Thane calls it when an instance is mounted, and never again for that instance. State created there lives as long as the instance does.

What follows a signal afterwards is the template, one `${…}` at a time. Clicking a question runs its click handler and writes the parts that read `open()`. It does not run `Question` again, and there is nothing to memoise.

This has a consequence that people coming from React trip over. A plain `const` in the setup is worked out once, so one that reads a signal goes stale. The build [refuses to show it](/docs/guide/signals#where-a-read-is-followed).

## A template alone, or an object {#what-a-setup-returns}

A setup that has only markup returns the template. One that has more returns an object, with these keys:

| Key | What it is |
| --- | --- |
| `template` | The markup, an `html` template |
| `styles` | A `css` template, or an imported `.css` file. It applies to this component and what is in it |
| `onMount` | Runs when the elements are on the page |
| `onDestroy` | Runs when the component goes. See [Lifecycle](/docs/guide/lifecycle) |

<Example id="components-offer-card" />

The two files show the usual split. `components/OfferCard.ts` exports the component, and the page imports it and calls it with [its props](/docs/guide/props). A component that needs no props is called with nothing: `${Footer()}`.

## The name makes the element {#the-element}

Each instance has an element of its own on the page, named after the component: `OfferCard` is mounted in `<offer-card>`. You can see it in the browser's inspector, and address it from a parent's stylesheet as `offer-card { … }`. Inside the component's own stylesheet the same element is `:host`.

The element is inline until you say otherwise, because a browser treats any tag it does not know that way. When margins or widths seem to be ignored, `:host { display: block; }` is most often what is missing. A component that is a whole row of a [list](/docs/guide/lists#rows-that-are-components) is a block without it.

Two details follow from the rule. A component called `Header` or `Dialog` gets the tag `<header->` or `<dialog->`, with a hyphen at its end, so that it is not the browser's own element. And two components in one app cannot share a name.

## Several components in one file {#several-in-a-file}

A component that is not exported is private to its file, as `Question` is above. That is a good place for a part that makes no sense elsewhere: the row of a table, the tab of a set of tabs.

Private does not mean that the name is free. A second `Question` in another file is a build error, `THANE013`, since both would claim `<question>` and the styles that go with it.

## Put the first one on the page {#mounting}

`mount()` starts an app. The entry calls it once, with the component that holds everything else:

<Example id="installation-entry" codeOnly />

It goes into `<body>` unless you pass a `target`. The handle that `mount()` returns takes the component away again with `destroy()`, which matters when Thane runs [inside a page that it does not own](/docs/recipes/embed-in-a-page). In an app with [routes](/docs/guide/routing), the first component is the shell around the pages.

## Common mistakes {#common-mistakes}

An early return reads like a condition. The setup runs once, though, so it would choose a template for good, and the build has room for one:

<Example id="components-two-returns" />

Other frameworks write a child as a tag. In a Thane template a tag is always an HTML element, and a component is a call:

<Example id="components-as-a-tag" />

`export default defineComponent(…)` is refused too, with `THANE400`: without a name there is nothing to call the element.

## Limits {#limits}

- **No async setup.** What a component loads is [an async computed](/docs/guide/loading-data) that its template shows. A page can [load before it appears](/docs/guide/routing).
- **One template for each component.** It can hold any number of root elements, and `when()` chooses inside it.
- **No shadow DOM.** A component renders ordinary elements. Its styles do not leak out, but a parent's styles reach in. See [Styling](/docs/guide/styling).
- **A component that contains itself** needs its type written out. [Recursive components](/docs/recipes/recursive-components) shows the form.
