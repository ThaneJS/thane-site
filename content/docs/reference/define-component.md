---
title: defineComponent
heading: defineComponent()
description: Makes a component from a setup function that runs once. The setup returns a template, or a template with styles and lifecycle hooks.
group: API of thane
order: 200
since: 0.2.0
checked: 2026-12-27
errors: [THANE412, THANE409, THANE408, THANE400, THANE413, THANE415, THANE417, THANE428, THANE013]
related:
  - /docs/guide/components
  - /docs/guide/props
  - /docs/guide/lifecycle
  - /docs/reference/component-context
  - /docs/reference/define-page
---

<Signature of="defineComponent" />

A component is a function that runs once for each place it is used in. It makes the state, says what the element shows, and hands both over. After that, only the parts of the template that read a changed signal are updated, and the function itself does not run again.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `P` | an object type | The props. Leave it out for a component without any |
| `setup` | `(ctx) => template` or `(ctx) => { … }` | Runs once, before the component is on the page. It is synchronous |

The setup is given a `ComponentContext`, an object with two members:

| Member | Type | What it is |
| --- | --- | --- |
| `props` | `Readonly<P>` | The props. Read them from this object, in the template or in a `computed()`, and they follow the parent |
| `root` | `HTMLElement` | The component's own element. It exists during setup and is not on the page yet |

It returns a template, or an object when there is more to say:

| Member | Type | What it is |
| --- | --- | --- |
| `template` | the result of `html` | What the element holds. Required |
| `styles` | the result of `css` | Styles for this element and what is inside it, its child components too. `:host` is the element itself |
| `onMount` | `() => void` | Runs when the element and its content are on the page |
| `onDestroy` | `() => void` | Runs when the component goes, before what `onCleanup()` registered |

## Returns {#returns}

A `Component<P>`: a function that takes the props and is called in a template, `${Plant({ name: 'Basil', every: 2 })}`. `mount()` and `defineRoutes()` take it too, without the call.

## Example {#example}

<Example id="api-define-component" />

Each plant has a count of its own, since the setup ran twice. The element is named after the constant: `Plant` is a `<plant->` on the page, and `WindowSill` a `<window-sill>`. A name of one word gets the hyphen at its end.

## Usage {#usage}

### Take what the parent gives {#props}

Props are read from `props`. A plain value, such as the sum of the bill here, is for reading: when the parent's changes, the child's text follows. A prop that the child has to write is a signal, and both hold the same one.

<Example id="api-define-component-props" />

### Start something, and stop it again {#hooks}

`onMount` is for what needs the element on the page: a timer that shows, a measurement, a library that draws into an element. The matching end goes into an `onCleanup()` beside it.

<Example id="api-define-component-hooks" />

Hide the clock, and the number of timers goes back to zero. Effects, computeds and listeners of a template end with the component by themselves, so they need none of this.

### Name the parameter's type {#context}

A helper that wants the component's element takes the context as `ComponentContext`. It can call `onCleanup()` as well, as long as it is called during the setup.

<Example id="api-component-context" />

## Caveats {#caveats}

- **The element is inline until you say otherwise.** It is a custom element, and browsers show those like a `<span>`. Write `:host { display: block }` for a box with a margin, a width or a border.
- **A setup is not `async`.** Data for a whole page comes from the `load` of `definePage()`. Data for a part of a page comes from an `effect()` with a signal beside it.
- **There is one `return` of a template.** The build has to see the template to compile it, so a choice between two is a `when()` inside it.
- **Children go first.** When a component leaves, its children are destroyed before it. Then comes its own `onDestroy`, and then its cleanups in the order they were made.
- **Names are unique in an app.** Two components called `Row` would be two definitions of one element, and `THANE013` stops the build.

## Common mistakes {#common-mistakes}

An early return reads well in a function that runs for each render. A setup runs once, and would show the first answer for ever:

<Example id="thane412" />

Editors and agents like to add a default export. A component has one name, and other files import it by that name:

<Example id="thane409" />

Three more come from the shape of the call. The call is the whole value of a `const` (`THANE408`), the `const` is there (`THANE400`), and the function goes by its own name (`THANE413`). A misspelt key such as `onMounted` is `THANE415`. A prop or a signal that is read into a variable of the setup is `THANE417`, and a cleanup returned from `onMount` is `THANE428`.
