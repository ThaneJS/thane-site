---
title: Known limitations
description: What Thane does not have, does not allow or does not report, grouped by what you are trying to do.
order: 60
checked: 2026-12-30
keywords: [not supported, SSR, streaming, context, Shadow DOM, Suspense, missing features, constraints]
related:
  - /docs/concepts/design-decisions
  - /docs/project/roadmap
  - /docs/reference/browser-support
  - /compare
---

This page is for the hour before you choose Thane, and for the day something will not work. Each entry says what is missing or refused, and what to do in its place. What is a choice and what is not finished yet is on [the roadmap](/docs/project/roadmap).

## Rendering {#rendering}

**No server rendering.** Thane renders nothing for a request: no streaming, no server functions, no hydration. A build can write each page with the content it shows, which covers pages that are the same for everyone. A route with a parameter gets files when [the build file](/docs/guide/build-file) says which values there are. See [prerendering](/docs/guide/prerendering) and [server rendering](/docs/recipes/server-rendering).

**Light DOM only.** Components have no shadow root. Styles are kept apart by a class, so a parent's rule for `p` reaches the paragraphs inside its children. [Styling](/docs/guide/styling) shows how to write rules that stay at home.

**Browsers from the end of 2023.** Older ones are not supported, and no option changes that: [browser support](/docs/reference/browser-support).

## Loading and state {#loading}

**No `async` setup.** A component's function cannot `await`. What it loads is an async computed, and the template shows its states: [loading data](/docs/guide/loading-data).

**No boundary for a part of the page.** In some frameworks one element catches every load below it and shows one spinner. In Thane each component shows the state of its own load. For one spinner, load in the parent and pass what came down, or load in the page's own `load` function, which holds the page back until everything is there.

**The screen is not held.** While a value loads again, the old one stays and `loading()` is true. Everything else on the page updates at once. A heading that belongs to loaded data should therefore be read from that data, and not from the signal that asked for it.

**A failed load, tried again, shows the older value meanwhile.** Say that Sencha loaded, Matcha failed, and the visitor presses "Try again". Until the answer is there, `when()` shows its ready template with Sencha's data. Put the name in the loaded data and show it from there.

**No context, no provide and inject.** Shared state is a module that exports signals. A widget that needs its own copy for each place on the page passes it as a prop: [passing state deep](/docs/recipes/pass-state-deep).

**Some cycles are found only while developing.** When signals keep setting each other, a development build stops after 500 rounds with an error. A production build has no such check, and ends in a stack overflow.

**A signal made two calls deep in a computed is made again.** Then a write to the earlier one is lost. The build refuses a signal made in the computed's own function or in one that it calls (`THANE432`), and does not look further. Make signals where their values arrive: in a setup, a store, or the async computed that loads them.

**A `.subscribe()` callback can run twice with one value**, when several signals change in one cascade and an earlier one sets the signal again. Compare with the last value if that matters.

## Templates {#templates}

**A template is known at build time.** It stands in a component, in a `const`, in another template, in `when()` or in `repeat()`, or it is a component's prop. A template returned by a function of your own, kept in a `let`, or chosen by a ternary is refused (`THANE403`, `THANE404`, `THANE405`). So is a component's call kept in a `const`.

**One return for each setup.** An early `return` in a branch is refused (`THANE412`). Choose inside the template with `when()`.

**A list row is one element or one component.** A pair such as `<dt>` and `<dd>` needs an element around it, for which HTML allows a `<div>`. A row cannot be a lone `when()`: filter the array instead (`THANE007`). Refs are not allowed in a row (`THANE016`).

**The empty template of a list is static.** It is one element without a `${…}` (`THANE011`). For an empty state that changes, put a `when()` beside the list.

**A line break between two tags is no space.** Two buttons on two lines touch each other. Write them on one line with a space between, write `&#32;`, or give them a margin.

## Components and files {#components}

**Component names are unique in an app.** The name gives the element, the class of the styles and the identity for hot updates. Two files that each have a private `Row` do not build together (`THANE013`): rename one.

**Components and templates are `const`.** `export default defineComponent(…)` has no name to go by and is refused (`THANE400`).

**A file edited in `thane dev` keeps its signals by name.** A signal in a `let`, inside a function, or whose value has another type now, starts again. So does an effect, and a listener that a module adds as it loads is added a second time. Reload the page when in doubt.

## Routes {#routes}

**No parameter at the root.** `'/:slug'` is refused. Give the pattern a fixed part first, `'/pages/:slug'`, or use `'/*'` with a page that loads what is at the address.

**One router in a page.** A second `mount()` with routes throws in a development build. Two apps side by side are possible, as long as only one of them has routes: [micro-frontends](/docs/recipes/micro-frontends).

**One page, one route.** A page made with `definePage()` belongs to its pattern. For two addresses with the same content, write two small pages that call one component.

**Types of routes are generated.** Until `thane dev`, `check`, `build` or `types` has run once, `navigate()` takes any string, and `route.search` has no values.

## What the build does not report {#not-reported}

A build that passes is not proof that an app is right. One gap is known and open: a `failed` template that looks only for one class of error shows nothing for any other. The build accepts it, because the failure is shown somewhere. Show something for every error, and decide on the class inside that:

<Example id="known-limitations-failed-class" />

Six more mistakes are found only while the app runs, in a development build: [what only a running app shows](/docs/reference/reactivity-rules#only-a-running-app).

Another checker's list was tried on Thane as well. Of its programs, {build-checks/scenarios.refused} are refused here and {build-checks/scenarios.correct} are correct as Thane runs them. {build-checks/scenarios.misbehaves} build and misbehave, and {build-checks/scenarios.no-equivalent} use something that Thane does not have. The programs are listed on [the benchmark's page](/benchmarks/what-the-build-refuses).

## Building {#building}

**Bun is required, in one exact version.** Under Node, or with another Bun, a command stops and says what to install: [the command line](/docs/reference/cli#bun).

**No plugins for the build.** Thane has no hook for a file type of your own or a CSS preprocessor. A tool that writes plain `.ts` or `.css` files can run before it, as in [utility CSS](/docs/recipes/utility-css).

**Production builds drop `console` calls and source maps** unless you turn them on. This is a default and not a limit, but it surprises people who look for a log line in a published app: [debugging](/docs/recipes/debugging).

**Trusted Types need a policy.** Under `require-trusted-types-for 'script'`, define a `default` policy before the app starts: [content security policy](/docs/recipes/content-security-policy).
