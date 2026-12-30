---
title: Thane and Angular
description: A complete platform beside a small framework. The same list with Angular 22's signals and in Thane, the measurements, and who should stay.
order: 50
kind: comparison
layout: article
checked: 2026-12-27
related: [/docs/migrate/from-angular, /compare, /benchmarks/agents, /docs/project/versioning, /docs/concepts/known-limitations]
keywords: [angular, thane vs angular, angular signals, zoneless, enterprise, typescript framework]
---

Comparing these two feature by feature is a little unfair to both. Angular is a platform: a framework, a command line, forms, HTTP, translation, components, and a promise about how long all of it is supported. Thane is a way to write components, with a router and a build. What can be compared is the part they share, and today that part looks more alike than you might expect.

## The same list in both {#the-same-list}

<Example id="compare-angular" />

This is Angular 22 as [its documentation](https://angular.dev/overview) writes it: a standalone component, signals, a `resource()` for the load, and `@if` and `@for` in the template. There is no Zone.js. If you remember modules, `ngOnInit` and `async` pipes, look again.

`signal()`, `computed()` and the loaded value have the same jobs on both sides. The rest is form. Angular has a class, whose fields the template reads through a syntax of its own, and it lists what the template uses in `imports`. Thane has a function, and the template is a string literal in it that reads constants.

Angular's `resource()` gives its loader an `AbortSignal`, as Thane's async `computed()` does. One detail differs. `value()` throws after a failure, so the code asks `hasValue()` first. In Thane the read gives the last value, and the build asks for a place that shows the error.

## Measured {#measured}

Angular 22.2.2 with signals and without Zone.js scores {js-framework-benchmark/score.angular} in js-framework-benchmark. Thane 0.2.0, the release before the one on this site, scores {js-framework-benchmark/score.thane}. The run is the one with Chrome 158, and 1 means the fastest entry in all nine operations.

<Chart id="speed" />

Download is {js-framework-benchmark/size.angular} KB for Angular and {js-framework-benchmark/size.thane} KB for Thane. The first paint came after {js-framework-benchmark/first-paint.angular} ms and {js-framework-benchmark/first-paint.thane} ms.

<Chart id="download-size" />

Neither number says much about a large business app on a company network. There the time goes into requests and into people, and Angular is fast enough.

A coding agent that built one complete app spent ${agent-benchmark/cost.angular} with Angular and ${agent-benchmark/cost.thane} with Thane, by the median of three sessions. The Angular app had {agent-benchmark/lines.angular} lines and sends {agent-benchmark/script.angular} KiB of script. The Thane app had {agent-benchmark/lines.thane} lines and sends {agent-benchmark/script.thane} KiB.

## What tells you about a mistake {#mistakes}

| The mistake | Angular | Thane |
| --- | --- | --- |
| A signal is shown without its call | Warning `NG8109` of the compiler, which a project can make an error | Error `THANE414` |
| A required input is not passed | Error of the compiler | Error of the type check |
| Something writes to a computed | Error of the type check | Error `THANE419` |
| A computed writes to a signal | `NG0600`, thrown when it runs | Error `THANE418` |
| A signal's array is changed in place | Nothing | Error `THANE434` |
| A value is worked out once in a field and goes stale | Nothing | Error `THANE417` |
| A failed load is shown nowhere | Reading `value()` throws. Without a read, nothing | Error `THANE420` |
| A wrong attribute or property in the markup | Error of the compiler, and underlined in the editor | Reported by the check, for what the compiler knows |

“Nothing” means that we found no check for it in the documentation. Angular's compiler checks a template against the types of the component behind it, and its language service does so while you type. That is stronger than what Thane offers in the editor. Thane has more to say about state that goes stale and about loads that fail.

## What Angular has and Thane does not {#what-angular-has}

- **Dependency injection,** with providers for the app, for a route or for one branch, and services replaced in tests.
- **Forms** that know what was touched, what is pending and what is invalid, as [signal forms](https://angular.dev/guide/forms/signals/overview) or reactive forms.
- **Rendering on a server,** hydration, and `@defer` for parts that load when they come into view.
- **Angular Material, the CDK and Angular Aria.** Tables, overlays, drag and drop, virtual scrolling, and accessible patterns without a style.
- **Translation** with extraction of messages, pipes for dates and currencies, and builds for each language.
- **A command line that writes and updates code.** `ng generate`, and `ng update` with migrations that rewrite your source.
- **DevTools** with a component tree, a profiler and the graph of signals.
- **A schedule.** One major version a year, and [24 months of support](https://angular.dev/reference/releases) for each.
- **A company that maintains it,** and many people who know it.
- **One way of doing things** that is the same in every team. A [style guide](https://angular.dev/style-guide) says how files are named and what goes where.

Thane shares one habit with it: there is meant to be a single way to write each thing.

## Which one {#which-one}

**Choose Angular** for a large app with many forms, many screens and several teams, and for one that has to be maintained by people who are not hired yet. Choose it when somebody will ask who supports this in two years. If you have an Angular app that works, bringing it to signals and zoneless will do more for it than a change of framework.

**Thane may fit** for something small next to such an app: a calculator, a widget, a kiosk, an internal tool. It suits a small team that wants to read every line that it ships, and does not miss the platform. [The limits](/docs/concepts/known-limitations) are worth ten minutes before you begin.

## Sources {#sources}

Read on 26 December 2026, when Angular was at 22.3.4. The Angular file above was built and run with that version.

- Angular: [overview](https://angular.dev/overview), [signals](https://angular.dev/guide/signals), [`resource`](https://angular.dev/guide/signals/resource), [zoneless](https://angular.dev/guide/zoneless), [`NG0600`](https://angular.dev/errors/NG0600), [extended diagnostics](https://angular.dev/extended-diagnostics), [server rendering](https://angular.dev/guide/ssr), [dependency injection](https://angular.dev/guide/di), [DevTools](https://angular.dev/tools/devtools), [language service](https://angular.dev/tools/language-service), [releases](https://angular.dev/reference/releases)
- Speed and size: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), and [our page about it](/benchmarks/js-framework-benchmark)
- Agents: [the agent benchmark](/benchmarks/agents)
