---
title: What ships to the browser
description: The code a visitor downloads with a Thane app, what decides its size, and which parts of your app make it grow.
order: 30
checked: 2026-12-27
keywords: [bundle size, runtime size, kilobytes, gzip, tree shaking, download]
related:
  - /benchmarks/app-size
  - /docs/recipes/analyse-the-bundle
  - /docs/guide/performance
  - /docs/concepts/how-the-compiler-works
---

A counter built with Thane is {app-size/counter.thane} KB of JavaScript, compressed. That is the component, the signals and the code that mounts it, and there is no second file that every app has to load. Thane has no fixed runtime: a bundle holds the parts of it that the app uses.

<Chart id="counter-size" />

A counter is the least an app can be. It tells you what a framework charges at the door, and little about the app you are building.

## The same thing at a more useful size {#small-apps}

These three apps load data, show what fails, and save or follow something.

| App | Thane | Solid 2.0 | ReactiveScript | React 19 |
| --- | --- | --- | --- | --- |
| A product catalogue | {app-size/catalogue.thane} KB | {app-size/catalogue.solid} KB | {app-size/catalogue.reactivescript} KB | {app-size/catalogue.react} KB |
| A cart | {app-size/cart.thane} KB | {app-size/cart.solid} KB | {app-size/cart.reactivescript} KB | {app-size/cart.react} KB |
| A stock watcher | {app-size/stock.thane} KB | {app-size/stock.solid} KB | {app-size/stock.reactivescript} KB | {app-size/stock.react} KB |

How they were built, and what else the figures hold, is on the page of the [app size benchmark](/benchmarks/app-size#method).

Read the table with one question in mind: what happens as my app grows? React's size is nearly all its library's, so it barely moves between these apps. Thane's grows with what you use, and your own code comes on top in both. In an app with hundreds of components the difference is a smaller share of the whole. How much each compiled component adds in the different frameworks has not been measured here.

## What is in the bundle {#what-is-in-it}

| You write | The bundle gets |
| --- | --- |
| Any component | Signals, and the code that clones a template and mounts it |
| `when()` or `repeat()` | The code for branches, or for rows |
| `computed(async …)` | The module that runs and cancels loads |
| `action()` | The module for saves. Optimistic values come with the first `optimistic()` |
| `styles` | The finished CSS, as text |
| Anything from `thane/router` | The router, without the parts your routes do not use |
| `--prerender` | The code that takes a prerendered page over |

The compiler looks inside these parts too. The router loses its guard step when no route has a `canEnter` or a `redirectTo`, and its typed search values when no route has a `search`. A list loses the code for row positions when no row asks for its index.

Your templates are in the bundle as text, without their comments and the layout of your files. Their HTML is not repeated for each instance of a component.

## What makes it bigger {#what-makes-it-bigger}

- **Packages.** One date library can weigh more than everything Thane brings. See what you have with `thane build --prod --analyze`: [bundle analysis](/docs/recipes/analyse-the-bundle).
- **Pages that are not lazy.** A route with `component: () => import('./pages/Tea.js')…` is a file of its own. A page that is imported at the top of the route table is in the first download of everyone.
- **A stylesheet put together as the app runs.** The build cannot scope a `css` text with a `${…}` in it. The app then carries the code that does. Use a CSS variable for the value that changes.

## What is not sent {#what-is-not-sent}

A production build has none of the checks of a development build, no type information, no source maps unless you ask for them, and no `console` calls. It also has no code for older browsers: see [browser support](/docs/reference/browser-support).

A development build holds all of that, so its size says nothing. Compare production builds, compressed.

## What the small size costs {#trade-offs}

The work moves to the build, which needs a compiler that reads your code and refuses what it cannot read. And a small bundle is one part of a fast page. Fonts, images and the requests your page waits for often decide more, and no framework makes them smaller.
