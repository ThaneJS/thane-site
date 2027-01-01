---
title: Pass content into a component
heading: Pass content into a component in Thane
description: A prop of the type Fragment is a slot. The parent writes markup as its value, with its own signals and handlers, and the child says where it goes.
group: Components
order: 110
status: built-in
since: 0.3.0
checked: 2027-01-01
keywords: [slot, slots, children, content projection, render props, layout component, wrapper]
comingFrom:
  react: "`children`, and props that hold JSX. Function props that return JSX, `render` props, have no equivalent."
  vue: "`<slot>` and named slots with `v-slot`. Scoped slots have no equivalent."
  svelte: "Snippets: `{#snippet actions()}` in the parent and `{@render actions()}` in the child. `<slot>` before Svelte 5."
  solid: "`props.children`, and props that hold JSX."
  angular: "`<ng-content>` with `select`, and `ng-template` with `ngTemplateOutlet`."
errors: [THANE403, THANE019]
related: [/docs/guide/components, /docs/recipes/default-prop-values, /docs/recipes/modal, /docs/recipes/generic-components]
---

A card, a dialog or a page layout owns the frame. What goes inside is for whoever uses it to decide, and that is what a slot is for.

<Example id="pass-content-into-a-component" />

The buttons sit inside `Card`, and yet they change `nights`, a signal the card has never heard of.

## How it works {#how-it-works}

### The child declares the places {#declare}

Each prop typed `Fragment` is a place for markup. This card has two, `body` and `actions`, and there is no limit to their number. The child puts them in its template as it puts any value: `${props.body}`.

### The parent fills them {#fill}

The value is an `html` template, written in the call. It is compiled in the parent, so its bindings read the parent's signals and its handlers are the parent's. When the card goes, the content goes with it.

### An empty place leaves nothing behind {#optional}

`actions` is optional. Shown alone, `${props.actions}` would render nothing for a card without buttons, but the `<footer>` around it would still be there with its margin. The `when()` takes the footer away too.

## Variations {#variations}

### Let the parent write the rows {#rows}

A frame around a list does not have to know what a row looks like. The parent writes the `repeat()` and passes the whole of it:

<Example id="pass-content-into-a-component-list" />

### Pass a component {#a-component}

A child component's call is a `Fragment` as well. `Card({ title: 'Map', body: StationMap({ id: 'ams' }) })` puts one component into another without the card importing it. That is also a way to [skip levels](/docs/recipes/pass-state-deep#skip-the-levels) that would only hand a value on. A `when()` goes there in the same way: `body: when(open(), StationMap({ id: 'ams' }))`. A list needs the element its rows stand in, so it has a template.

## Pitfalls {#pitfalls}

**A function that returns markup is not a slot.** In React a parent can pass `row={(train) => …}`. A template in Thane is compiled where it stands, and a function's result is a value that arrives too late for that:

<Example id="pass-content-into-a-component-function" />

Pass the rows, as in the fix, or [a component for one item](/docs/recipes/generic-components) that both sides import.

**The type is read in the child's file.** The build decides which props are slots from the props type as it is written there. Declare it beside the component, and do not import it from a file of shared types.

**Styles of both reach the content.** The slot's markup stands inside the child's element, which stands inside the parent's. A rule for `p` in either stylesheet applies to a `<p>` in the slot. The rules of `Card` name `section` and `footer` for that reason, and leave `button` alone.

## Accessibility {#accessibility}

The frame knows its title and the content does not, so the frame is the one to name the region. The card's `aria-label` repeats its heading for a screen reader's list of landmarks. Heading levels need an agreement: a card that always writes `<h2>` is wrong inside a section that has its own `<h2>`, and a `Fragment` prop for the heading solves that.
