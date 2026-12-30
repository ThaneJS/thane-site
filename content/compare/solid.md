---
title: Thane and Solid
description: The closest relative of Thane. Signals and a setup that runs once in both, two views of async data, and what Solid 2.0 can do that Thane cannot.
order: 40
kind: comparison
layout: article
checked: 2026-12-27
related: [/docs/migrate/from-solid, /compare, /docs/concepts/reactivity-model, /docs/guide/loading-data, /benchmarks/app-size]
keywords: [solid, solidjs, thane vs solid, solid 2.0, signals, solidstart]
---

If Thane reminds you of Solid, that is fair. In both, a component is a function that runs once, and a signal is a function that you call. An update goes straight to the text or the attribute that read it. Solid has done this for years, in JSX, and with far more around it. What is left to compare is how each deals with async data, and when it tells you that something is wrong.

This page is about Solid 2.0. [The documentation of 1.x](https://v1.solidjs.com) is still there, and many apps still run on it.

## The same list in both {#the-same-list}

<Example id="compare-solid" />

A memo in Solid 2.0 may return a promise, and whoever reads it waits. So `shown` reads `seeds()` as if it were there already. `<Loading>` and `<Errored>` catch what is not there yet and what failed. This is the more elegant of the two. Each step can be written as though nothing were async.

In Thane, `seeds()` is `undefined` until the answer comes, and `shown` has to say what it does then. That is the `?? []` in the code. The states belong to the value, and a `when()` shows them.

## Two views of a page that is loading {#async}

| | Solid 2.0 | Thane |
| --- | --- | --- |
| While new data loads | The whole update waits, so old heading and old data stay together | Everything else updates at once, and the loaded part keeps its last value |
| A read before the first answer | Suspends the reader up to the next `<Loading>` | Gives `undefined`, which the type says |
| Who shows the wait | The nearest boundary above | The component that shows the value |
| A read after an `await` | Is not followed | Is followed |
| An older answer that arrives late | Is dropped | Is dropped, and its request is aborted through a signal it was given |
| Showing a change before it is saved | `createOptimistic` in an `action` | `optimistic()` in an `action()` |

Solid's rule has a real advantage. A screen [never shows a mix of old and new](https://docs.solidjs.com/concepts/async-reactivity), and nobody has to think of it. In Thane a heading that reads the id can run ahead of the data below it, unless you read the heading from the data. No message warns of that.

Thane's rule is smaller to learn. A write is there on the next line, and nothing on the page waits for something elsewhere.

## Measured {#measured}

The entry of js-framework-benchmark is Solid 1.9.3, not 2.0. It scores {js-framework-benchmark/score.solid}, and Thane 0.2.0 scores {js-framework-benchmark/score.thane}, where 1 is the fastest entry throughout. Both are from the run with Chrome 158, and both have a successor by now.

<Chart id="nine-operations" />

That is close enough to call it a draw for any real app. Their downloads there are {js-framework-benchmark/size.solid} KB and {js-framework-benchmark/size.thane} KB.

With Solid 2.0 the sizes are further apart, as it carries more. A counter is {app-size/counter.solid} KB against {app-size/counter.thane} KB. A shop with a catalogue is {app-size/catalogue.solid} KB against {app-size/catalogue.thane} KB, minified and gzipped.

<Chart id="counter-size" />

Solid is not in the agent benchmark that the other pages quote. It is in [the defect benchmark](/benchmarks/defects), where agents left about as few defects in Solid 2.0 as in Thane, and wrote less to get there.

## What tells you about a mistake {#mistakes}

| The mistake | Solid 2.0 | Thane |
| --- | --- | --- |
| A signal is shown without its call | TypeScript: an accessor is no child of an element | Error `THANE414` |
| A value is read once in the component's body | `STRICT_READ_UNTRACKED`, in the console in development | Error `THANE417` in the build |
| Props are taken apart | The linter, and the same message in the console | Error `THANE417` in the build |
| A computation writes to a signal | `REACTIVE_WRITE_IN_OWNED_SCOPE`, thrown in development, and a rule of the linter | Error `THANE418` in the build |
| A store is changed outside its setter | `STORE_WRITE_OUTSIDE_SETTER` in development, and a rule of the linter | Error `THANE434` for a signal's value |
| A load has no place to wait | `ASYNC_OUTSIDE_LOADING_BOUNDARY` in development | Shows nothing until it is there |
| A failed load is shown nowhere | An error in the console, and updates stop | Error `THANE420` in the build |

Solid's messages are good ones. Each has a code, names the component and the line, and links to a page that explains it. They need the code to run, so a branch that nobody opened stays unknown. The [diagnostics](https://docs.solidjs.com/reference/solid-js/diagnostics) also cover speed, such as loads that wait for each other. Thane has nothing like that.

## What Solid has and Thane does not {#what-solid-has}

- **Rendering on a server,** with streaming, hydration and server functions.
- **Stores.** An update to one field, deep in a tree, that touches only its readers.
- **Boundaries** for waiting and for errors, and `<Reveal>` to set the order in which regions appear.
- **A screen that holds,** with `isPending`, `latest` and `createDeferred` to work with it.
- **Context,** for a value that belongs to one branch.
- **JSX with its types,** checked while you type, and every tool that reads JSX.
- **A community and libraries,** such as Kobalte, Solid Primitives and TanStack's adapters.
- **Values from async iterables.** In Thane a stream needs an effect.

## Which one {#which-one}

**Choose Solid** for an app that a server renders, for deep state that changes in many places, or when a consistent screen during loading matters more than an early one. If you know React and want signals, its JSX makes it the shorter step. Between the two, it is the default.

**Thane may fit** if you want plain TypeScript without JSX, and the smallest download for an app in the browser. It also fits if you want the mistakes in the table to stop a build, where Solid would report most of them in a console.

## Sources {#sources}

Read on 26 December 2026, when Solid was at 2.0.6 and the 1.x line at 1.9.21. The Solid file above was built and run with 2.0.6.

- Solid: [reactivity](https://docs.solidjs.com/concepts/reactivity), [async reactivity](https://docs.solidjs.com/concepts/async-reactivity), [boundaries](https://docs.solidjs.com/concepts/boundaries), [mutations](https://docs.solidjs.com/concepts/mutations), [stores](https://docs.solidjs.com/concepts/stores), [debugging reactivity](https://docs.solidjs.com/guides/debugging-reactivity), [diagnostics](https://docs.solidjs.com/reference/solid-js/diagnostics)
- Speed: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), and [our page about it](/benchmarks/js-framework-benchmark)
- Size: [App size](/benchmarks/app-size), where the apps are Solid 2.0. Agents: [the defect benchmark](/benchmarks/defects)
