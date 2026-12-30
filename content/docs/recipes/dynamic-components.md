---
title: Dynamic components
heading: Choose a component at run time in Thane
description: A chain of when() decides which component is on the page. Thane has no dynamic component tag, because each template is compiled where it stands.
group: Components
order: 130
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [component map, switch component, tabs, blocks, CMS, polymorphic]
comingFrom:
  react: "A variable with a capital letter, `<View />`, or a map of components."
  vue: "`<component :is=\"view\">`, and `<KeepAlive>` to keep the state of a hidden one."
  svelte: "A variable as the tag, `<View />`. `<svelte:component>` before Svelte 5."
  solid: "`<Dynamic component={view()} />`, or `<Switch>` and `<Match>`."
  angular: "`*ngComponentOutlet`, `ViewContainerRef.createComponent()`, or `@switch`."
errors: [THANE403]
related: [/docs/guide/conditionals, /docs/recipes/load-code-on-demand, /docs/recipes/recursive-components, /docs/recipes/multi-step-form]
---

Three ways to hand over an order need three different forms, and one signal knows which.

<Example id="dynamic-components" />

Fill in an address, look at the voucher, and come back. The address is still there. The friend's email is not, and [the reason](#state) is where each of the two lives.

## How it works {#how-it-works}

### One condition for each component {#a-chain}

`when()` takes a condition, what shows while it holds, and what shows otherwise. The last part can be another `when()`, which gives a chain with an end: `when(a, A(), when(b, B(), C()))`.

Each call has the props of its own component, checked against that component's type. `Delivery` needs the address and the others do not. A map of components would have to give all three the same props.

### Where the state lives {#state}

A component that is hidden is destroyed, and a new one is made when it shows again. So `email`, a signal of `Voucher`, starts empty each time. `address` belongs to the parent, which stays, and is handed to `Delivery` as a signal.

Decide it for each value: what a visitor typed usually wants to live in the parent, and what a menu had open can go.

## Variations {#variations}

### A page made of blocks {#blocks}

Content systems deliver an article as a list of blocks, and each says what kind it is. `BlockView` does the choosing in one place:

<Example id="dynamic-components-blocks" />

`as('quote')` gives the block, typed as a quote, or `undefined`. The branch of `when()` receives it with that type, so `block.by` is there for a quote and an error for a text. A kind that the app does not know shows nothing. Add a last `when()` that reports it if you want to hear about it.

### Keep the hidden one alive {#keep-alive}

To keep a component with everything in it, do not remove it. Put it in an element with `hidden=${way() !== 'voucher'}`: it stays mounted, along with its timers and its requests.

### Load the code of each when it is chosen {#lazy}

A chart that one visitor in ten opens does not have to be in the first download. [Load code on demand](/docs/recipes/load-code-on-demand) shows how, and routes do it [by themselves](/docs/recipes/lazy-pages).

## Pitfalls {#pitfalls}

**A map of components does not build.** The compiler turns `Open()` into markup at the place where it stands. Which component `views[now()]` is would be known in the browser only:

<Example id="dynamic-components-map" />

The gain is that the build knows which components a page can show, and checks the props of each. The price is a line for each choice, also when there are twenty.

## Accessibility {#accessibility}

The choice is a group of radio buttons in a `<fieldset>`, so its name is read out with the first option and the arrow keys move through it. The new form follows directly after the group, where a keyboard gets to it next. If a choice changes something further away, announce it: [Announce changes](/docs/recipes/announce-changes).
