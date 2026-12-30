---
title: A tour in ten minutes
heading: Thane in ten minutes
description: State, derived values, templates, lists, conditionals, props, loading, saving and routes. Nine small examples from one tea shop, all running.
order: 60
checked: 2026-12-27
related: [/learn, /docs/guide/signals, /docs/guide/templates, /docs/reference/cheat-sheet]
---

Each part below is a piece of a tea shop, with its whole code. Click the examples as you read, and open the ones you want to change in the playground. The headings lead to the guides, which say the rest.

## State {#state}

<Example id="tour-state" />

`signal(2)` makes a piece of state with a first value. A call without an argument reads it, and a call with one writes it.

The function around it is the component's setup. It ran once, when the example appeared. A click does not run it again: the write goes to the text and to the first button's `disabled`, because those two read `cups()`.

You will also see that `@click` holds a plain expression and no function. An expression on an event runs when the event happens. More in [Signals](/docs/guide/signals).

## Derived values {#derived-values}

<Example id="tour-derived" />

`grams` and `water` have no value of their own to go wrong. A `computed()` says how to work something out, and is right whenever you read it.

Without it, `const grams = cups() * 2.5` would be worked out once, for two cups. That line is a build error in Thane, and it is the mistake to know about. More in [Computed values](/docs/guide/computed).

## Templates {#templates}

<Example id="tour-templates" />

A template is HTML with `${…}` in it. Four things differ from a plain HTML file:

- `${…}` in text shows a value, and follows the signals it reads.
- `name=${…}` binds an attribute, and `class:name=${…}` puts a class on and takes it off.
- `@event=${…}` runs on an event.
- `bind:value=${message}` ties a field to a signal in both directions. It takes the signal itself, without the call.

Styles that are returned beside the template apply inside this component and nowhere else. More in [Templates](/docs/guide/templates).

## Lists {#lists}

<Example id="tour-lists" />

`repeat()` takes an array, a function that gives a row, and options. The key names the property that tells one item from another. With it, removing the first row removes that row and touches none of the others.

The array itself is never changed. `[...lines(), line]` is a new one, and a new value is what a signal tells the page about. More in [Lists](/docs/guide/lists).

## Conditionals {#conditionals}

<Example id="tour-conditionals" />

`when()` shows its second argument while the first is true, and its third while it is not. What is not shown is not on the page at all. Untick the box and tick it again: the paper keeps its colour, because `paper` belongs to the component and not to the part that came and went.

For text alone, a ternary is enough. More in [Conditionals](/docs/guide/conditionals).

## Components and props {#props}

<Example id="tour-props" />

A component is used by calling it, `${TeaBox({ … })}`, with its props as an object. TypeScript checks them like any other argument.

`count: assam()` hands over a value that reads a signal, and the child follows it. Changes go the other way through a function: the child calls `props.onAdd`, and the parent decides what that does. More in [Props](/docs/guide/props).

## Loading {#loading}

<Example id="tour-loading" />

A `computed()` with an `async` function is a value that is loaded. It starts when something shows it, and loads again when a signal that it read changes, which is `kind` here. Give the computed itself to `when()`, with a template for the first load and one for a failure.

Choose *Herbal* to see a failure, then try again. Two details that a request written by hand often misses are taken care of. A quick change of mind drops the older request, and what had loaded stays on the page until the next answer is there. More in [Loading data](/docs/guide/loading-data).

## Saving {#saving}

<Example id="tour-saving" />

`action()` is for changes that are sent somewhere. `order.pending()` is true while a save is on its way, and `order.error()` holds what went wrong with the last one. Order more than five boxes to see it.

If nothing showed `order.error()`, this would not build. A save that fails without a word is a mistake like any other. More in [Saving data](/docs/guide/saving-data).

## Pages and routes {#routes}

<Example id="tour-routes" />

The route table maps paths to pages. The shell stays on screen, and each page goes into its `<router-outlet>`. A plain `<a href="/">` navigates without loading the site again.

`TeaPage` is about one tea, so it finds that tea before it shows. The second argument of `definePage()` gets the parameters of the address and returns the data, or `null` when there is nothing at that address. More in [Routing](/docs/guide/routing).

## What you have seen {#what-you-have-seen}

That is most of Thane: `signal()`, `computed()`, `html`, `when()`, `repeat()`, `defineComponent()`, `action()` and a route table. `effect()`, `linked()` and `ref()` come up less often, and have their own guides.

[The tutorial](/learn) goes through the same ground with you at the keyboard. To start on something of your own, [make a project](/docs/start/quick-start) and keep [the cheat sheet](/docs/reference/cheat-sheet) open.
