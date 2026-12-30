---
title: Comparisons
heading: Thane beside other frameworks
description: Seven frameworks side by side. What you write, what the browser runs, when a mistake with state is reported, and what each has that Thane lacks.
order: 0
kind: comparison
layout: article
checked: 2026-12-27
related: [/compare/react, /compare/vue, /compare/angular, /benchmarks, /docs/concepts/known-limitations]
keywords: [comparison, alternatives, versus, react, vue, svelte, solid, angular, ripple]
---

The author of Thane writes these pages, so read them with that in mind. To keep them useful anyway, there are rules. Each framework is described from its own documentation, with a link and a date. Its code is written the way that documentation teaches, and was built and run before it was put here. Each page lists what the other one has and Thane does not.

## At a glance {#at-a-glance}

| | You write | The browser runs | A mistake with state is reported |
| --- | --- | --- | --- |
| [React](/compare/react) | Functions that return JSX | React, which calls a component again and changes what differs | By a linter in the editor, and by checks in development |
| [Angular](/compare/angular) | Classes with templates in Angular's own syntax | Compiled templates that follow signals | By the compiler, partly as warnings, and when it happens |
| [Vue](/compare/vue) | `.vue` files with script, template and style | Compiled render functions and a virtual DOM | By a linter, by some compiler warnings, and in development |
| [Solid](/compare/solid) | Functions that return JSX and run once | Compiled DOM updates that follow signals | By a linter, by the types, and in development |
| [Svelte](/compare/svelte) | `.svelte` files | Compiled DOM updates that follow signals | By the compiler as warnings, and when it happens |
| [Ripple](/compare/ripple) | `.tsrx` files, TypeScript with markup in it | Compiled DOM updates that follow tracked values | By the types, and in development |
| Thane | `.ts` files with `html` templates | Compiled DOM updates that follow signals | By the build, as an error that stops it |

The last column is where Thane differs most, so here is what it means. The message comes before the page runs, and nobody has to install or switch on anything for it. It also means that code which would have worked by luck does not build until it is changed.

## The differences that decide {#what-decides}

Speed rarely decides, and the tables below say why. These questions do:

**Does a server have to render the page for each request?** Then Thane is out. React, Vue, Svelte, Solid, Angular and Ripple all render on a server. Thane writes pages at [build time](/docs/guide/prerendering) at most.

**Do you need ready-made parts?** Date pickers, data grids and design systems exist for React, Angular and Vue in large numbers. For Svelte and Solid there are fewer, and for Ripple a handful. For Thane there are none.

**Will you hire for it?** Many developers know React, Angular or Vue. Expect nobody you interview to know Thane. People who have used signals elsewhere learn it quickly, and that is the most that can be said.

**How much risk can you take?** Thane is below version 1.0, has [one author](/docs/project/faq), and changes between versions. React, Angular and Vue have years of large sites behind them.

**Who writes the code?** If a coding agent writes much of it, there are two forces. A model has read a great deal of React and close to no Thane. In return, `thane check` tells it exactly what to change. [What an agent needs](/benchmarks/agents) has the measurements, in both directions.

## Speed and size {#speed-and-size}

js-framework-benchmark has one table app, written for each framework by people who know it. The score is the time for nine operations against the fastest entry, so 1 is the best possible.

| | Score | Download | First paint |
| --- | ---: | ---: | ---: |
| Without a framework | {js-framework-benchmark/score.vanilla-javascript} | {js-framework-benchmark/size.vanilla-javascript} KB | {js-framework-benchmark/first-paint.vanilla-javascript} ms |
| Thane 0.2.0 | {js-framework-benchmark/score.thane} | {js-framework-benchmark/size.thane} KB | {js-framework-benchmark/first-paint.thane} ms |
| Ripple 0.3.112 | {js-framework-benchmark/score.ripple} | {js-framework-benchmark/size.ripple} KB | {js-framework-benchmark/first-paint.ripple} ms |
| Solid 1.9.3 | {js-framework-benchmark/score.solid} | {js-framework-benchmark/size.solid} KB | {js-framework-benchmark/first-paint.solid} ms |
| Svelte 5.42.1 | {js-framework-benchmark/score.svelte} | {js-framework-benchmark/size.svelte} KB | {js-framework-benchmark/first-paint.svelte} ms |
| Vue 3.5.39 | {js-framework-benchmark/score.vue} | {js-framework-benchmark/size.vue} KB | {js-framework-benchmark/first-paint.vue} ms |
| React 19.2.0 | {js-framework-benchmark/score.react} | {js-framework-benchmark/size.react} KB | {js-framework-benchmark/first-paint.react} ms |
| Angular 22.2.2 | {js-framework-benchmark/score.angular} | {js-framework-benchmark/size.angular} KB | {js-framework-benchmark/first-paint.angular} ms |

The numbers are of these versions, in [the run with Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), read on 26 December 2026. For Thane that is 0.2.0, and these pages describe 0.4.0, which has no official run yet.

<Chart id="speed" />

Two warnings about this chart. The operations change a thousand rows or more, which most apps never do at once. And the frameworks near the top are so close together that a user could not tell them apart. [The benchmark page](/benchmarks/js-framework-benchmark) has every operation.

This benchmark is run by others. The sizes of small apps and the sessions with coding agents, which some of the pages quote, are Thane's own measurements. [The benchmark pages](/benchmarks) say how each was made.

## Moving from one of them {#moving}

If you have decided, there is a page for the move from [React](/docs/migrate/from-react), [Vue](/docs/migrate/from-vue), [Svelte](/docs/migrate/from-svelte), [Solid](/docs/migrate/from-solid) and [Angular](/docs/migrate/from-angular). [Into an existing page](/docs/migrate/into-an-existing-page) shows how to start with one part and keep the rest.

If you find a statement about another framework that is wrong or out of date, [please report it](/docs/project/contributing). It is a mistake on this site like any other.
