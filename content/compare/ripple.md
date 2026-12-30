---
title: Thane and Ripple
description: Two young frameworks that compile to direct DOM updates. The same list in both, speed and size, and how far each is from being ready for you.
order: 60
kind: comparison
layout: article
checked: 2026-12-27
related: [/compare, /compare/solid, /docs/concepts/how-the-compiler-works, /docs/project/roadmap, /benchmarks/js-framework-benchmark]
keywords: [ripple, ripplejs, thane vs ripple, tsrx, signals]
---

Ripple is one of the newer names in this comparison, and the one that is nearest to Thane in the speed table. Its author, Dominic Gannaway, worked on React, Svelte, Lexical and Inferno before it. Its idea is a language: files end in `.tsrx`, and TypeScript in them has markup and control flow. Thane went the other way and added no syntax at all.

## The same list in both {#the-same-list}

<Example id="compare-ripple" />

Look at the inside of `@try`. The load, the filtered list and the total are declared where they are used, in the middle of the markup. What shows meanwhile and what shows after a failure follow as branches, like the `catch` of ordinary code. A read of `trackAsync()` that comes too early waits. So the filter need not ask whether there is anything to filter.

Thane puts all state above the template and names the states of the load in `when()`. It reads less smoothly. But it is a `.ts` file, so formatters, linters, editors and review tools need nothing new.

| | Ripple | Thane |
| --- | --- | --- |
| State | `track(0)`, read and written as `count.value` | `signal(0)`, read as `count()` and written as `count(1)` |
| Derived | `track(() => …)` | `computed(() => …)` |
| A condition, a list | `@if`, `@for (… of …; key …)` | `when()`, `repeat()` |
| Lists that notice a push | `RippleArray`, `RippleMap`, `RippleSet` | None: a new array each time |
| Outside a component | [Not at the top of a module](https://www.ripple-ts.com/docs/guide/reactivity) | Anywhere, which is how state is shared |
| Reads after an `await` | Not followed | Followed |

## Measured {#measured}

js-framework-benchmark has Ripple 0.3.112 at {js-framework-benchmark/score.ripple} and Thane 0.2.0 at {js-framework-benchmark/score.thane}, with 1 for the fastest entry. The run is the one with Chrome 158. Both have moved on. Ripple is at 0.6.1, and this site describes Thane 0.4.0.

<Chart id="nine-operations" />

You will not feel that distance. Downloads are {js-framework-benchmark/size.ripple} KB for Ripple and {js-framework-benchmark/size.thane} KB for Thane. The first paint came after {js-framework-benchmark/first-paint.ripple} ms and {js-framework-benchmark/first-paint.thane} ms.

Ripple was not part of the agent benchmark, so there is no figure for that here.

## What tells you about a mistake {#mistakes}

Ripple's documentation has no list of diagnostics to compare with, so this section is short. A derived value has a type that can only be read, and a write to one [warns in development](https://www.ripple-ts.com/docs/guide/reactivity). ESLint, Prettier and VS Code have plugins for it.

Thane refuses such code in the build, with [a numbered error](/errors) for each kind of mistake. From the documentation of the two, this is where Thane is further along.

## What Ripple has and Thane does not {#what-ripple-has}

- **Rendering on a server,** complete or streamed, with hydration that can be put off until a part is needed.
- **Server modules.** A function in the same file that runs on the server and is called from the browser.
- **Boundaries.** `@try` covers everything inside it, for waiting and for errors.
- **Reactive collections,** context, portals, `Activity`, and view transitions as components.
- **Values from async iterables,** as in a stream of rows.
- **A place for your Trusted Types policies.** Under that rule Thane needs a default policy instead.
- **A syntax that is shared.** The same language, TSRX, also compiles to React and to Solid.
- **An editor that knows the markup,** through its extension.
- **Vite,** with the plugins that come with it, and an integration of TanStack Router.

## How ready are they? {#how-ready}

This matters more than anything above. [Ripple's documentation](https://www.ripple-ts.com/docs/libraries) says: "please do not rely on Ripple for production! Ripple is not production ready, and may have breaking changes at any moment."

Thane makes no large promise either. It is below 1.0, it has one author, and [upgrades can break code](/docs/project/upgrading). Its errors are documented and each release lists what changed. You would still be among the first.

## Which one {#which-one}

**Choose Ripple** to explore where templates in TypeScript could go, or if you want rendering on a server and streams in something this new. Its authors welcome that, and ask you to keep it out of production for now.

**Thane may fit** if the app runs in the browser and you want standard TypeScript files and a strict build. If you need certainty more than either of them can give, [Solid](/compare/solid) and [Svelte](/compare/svelte) have a similar model and a much longer history.

## Sources {#sources}

Read on 26 December 2026, when Ripple was at 0.6.1. The Ripple file above was built and run with that version.

- Ripple: [introduction](https://www.ripple-ts.com/docs/introduction), [reactivity](https://www.ripple-ts.com/docs/guide/reactivity), [async data](https://www.ripple-ts.com/docs/guide/async-data), [bindings](https://www.ripple-ts.com/docs/guide/bindings), [libraries](https://www.ripple-ts.com/docs/libraries), [its own comparison](https://www.ripple-ts.com/docs/comparison)
- Speed and size: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), and [our page about it](/benchmarks/js-framework-benchmark)
