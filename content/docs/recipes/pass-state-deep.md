---
title: Pass state deep
heading: Pass state deep in Thane
description: Export a signal from a module, and any component that imports it follows it. Thane has no context, so nothing has to be provided above.
group: State
order: 200
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [context, provide inject, prop drilling, dependency injection, global state]
comingFrom:
  react: "`createContext`, a provider component and `useContext`."
  vue: "`provide()` and `inject()`, or a `ref` that a module exports."
  svelte: "`setContext()` and `getContext()`, or `$state` in a `.svelte.js` module."
  solid: "`createContext`, a `Provider` and `useContext`, or a signal that a module exports."
  angular: "A service with a signal, `providedIn: 'root'`, that components get with `inject()`."
related: [/docs/guide/shared-state, /docs/recipes/pass-content-into-a-component, /docs/recipes/dark-theme, /docs/concepts/known-limitations]
---

The amounts in a recipe are three components below the page, and the switch between grams and cups is somewhere else entirely. Neither knows the other.

<Example id="pass-state-deep" />

`Recipe` and `Ingredients` do not mention units. They would not change if the units went away.

## How it works {#how-it-works}

### One module holds the state {#one-module}

`stores/Units.ts` makes the signal and exports it. A module runs once, so every file that imports it gets the same signal. That is all a [store](/docs/guide/shared-state#stores) is.

### Functions of the store read it for you {#functions}

`amount('flour', 300)` reads `units()` as it runs. A binding that calls a function of another file is followed while it runs, so `Amount` is written again when the units change. The conversion has one home, and the component asks for the finished text.

### No order to keep {#no-order}

A provider has to be above whoever asks. An import does not, so a component with a store works wherever you mount it: in a dialog, in a test, in a list of examples like this one.

## Variations {#variations}

### Two of them on one page {#two-of-them}

A module has one instance for the page. When each copy of a widget needs its own state, make the state in a function and call that once for each:

<Example id="pass-state-deep-model" />

`Panel` hands `steep` on in one prop, whatever the model grows to hold. This is the closest thing to a context that ends at a certain element.

### Skip the levels {#skip-the-levels}

Often the value is only passing through because the middle component mounts the one that needs it. Let the parent mount it and hand it over as [content](/docs/recipes/pass-content-into-a-component). The middle component then has a slot, and no prop for a value it does not read.

### Let only the store write {#read-only}

Export the signal as a `ReadonlySignal`, and the functions that change it beside it. Components can follow it, and every write goes through a function with a name. [Shared state](/docs/guide/shared-state) has an example.

## Pitfalls {#pitfalls}

**A module's state outlives the page that used it.** Leave the route and come back, and the filter is still set. That is what you want for a basket, and rarely for a form. State that should end with a component belongs in its setup.

**Tests share it too.** Two tests in one file see the same signal. Set it back before each one, or test the function that makes the model. [Test state](/docs/recipes/test-state) shows both.

**Not everything that is deep is shared.** Two levels are no distance. A prop shows in the call what a component depends on, and an import hides it. Use the store when the levels between have nothing to do with the value.
