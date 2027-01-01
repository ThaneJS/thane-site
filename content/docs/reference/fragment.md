---
title: Fragment
description: The type of a template. Take one as a prop, and a component has a place that its parent fills.
group: Types of thane
order: 310
since: 0.3.0
checked: 2027-01-01
errors: [THANE403, THANE404, THANE405, THANE019]
related:
  - /docs/recipes/pass-content-into-a-component
  - /docs/guide/templates
  - /docs/reference/html
  - /docs/guide/props
---

<Signature of="Fragment" />

Everything that can stand between two tags as markup has this type. You get one from `html`, `when()` and `repeat()`, and from the call of a component. The name is needed in one place above all: the props of a component that lets its parent write a part of it.

## Members {#members}

None that you can use. The member in the signature is a mark for the type checker, so that a text or an element is not taken for a template. A `Fragment` cannot be read, measured or put on the page by hand.

## Example {#example}

`Panel` has two such places, and one of them is optional. `RoomPanel` fills both, with its own signal in them:

<Example id="api-fragment" />

The click on `Stay longer` belongs to `RoomPanel`, although `Panel` shows the button. A template is compiled where it is written, and has the signals and handlers of that place. The styles of both components reach it, since it stands inside both.

## Usage {#usage}

### Share a piece between files {#share}

A template that needs no props can be a `const` in a module. It is copied wherever it is used, and all copies follow the module's signals.

<Example id="api-fragment-shared" />

As soon as it should differ from one use to the next, make it a component. That is what props are for.

### Leave a place empty {#optional}

Write `footer?: Fragment` and put `${props.footer}` in the template. If the parent gives none, nothing is shown there. The elements around it are still on the page, so an empty `<footer>` with a border would be visible. To leave the frame out as well, put it in a `when(props.footer, …)`.

## Caveats {#caveats}

- **The build has to see the template.** It can follow a `const`, an import and a prop. It cannot follow an array, an object's member or a `let`.
- **The props type belongs in the component's file.** The build reads there which props are fragments, in the call or in an interface or type of the same file.
- **A template cannot take arguments.** A function that returns `html` is a component without a name, and it is refused.

## Common mistakes {#common-mistakes}

Markup with an argument looks like a small function. Written that way there is nothing for the build to place, and it asks for the component that it is:

<Example id="thane403" />

A component is no function that gives markup to keep. It is called where a template takes it, and a choice between two is a `when()`:

<Example id="thane403-component" />

`THANE019` reports a template that holds one component and nothing else, where the component can stand by itself. `THANE404` reports a template that a `?`, `&&` or `map()` picks, and names `when()` or `repeat()` for it. It also reports a template that is handed to a function of yours. `THANE405` reports a `const` that is one of two templates.
