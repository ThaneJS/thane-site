---
title: Thane and React
description: The same list in React 19 and in Thane, with measured speed and size, what each reports about a mistake, and the many reasons to choose React.
order: 10
kind: comparison
layout: article
checked: 2026-12-27
related: [/docs/migrate/from-react, /compare, /benchmarks/js-framework-benchmark, /benchmarks/agents, /docs/concepts/known-limitations]
keywords: [react, thane vs react, jsx, hooks, react compiler, next.js, server components]
---

For most teams, React is the safe choice, and this page will not argue otherwise. It has the libraries, the people and the years. Thane is a small alternative for apps that live in the browser. It downloads less, it updates single places instead of components, and its build refuses the mistakes that React leaves to a linter.

## The same list in both {#the-same-list}

Five packets of seeds are loaded, filtered as you type, and added up.

<Example id="compare-react" />

The React side follows [the documentation of `use`](https://react.dev/reference/react/use). The promise is kept outside the components, `<Suspense>` shows the wait, and an error boundary shows the failure. The boundary comes from `react-error-boundary`, as it does in React's own examples. In an app you would more likely use TanStack Query or a framework's loader, and the promise would not be your business.

What differs is where things are said. React splits the component, so that the part which waits can be replaced as a whole. Thane keeps one component and gives `when()` a template for each state. In return, React's boundary would also cover ten more components below it, and Thane's `when()` covers one value.

`shown` and `total` are plain constants in React. Each key press calls `Results` again and works them out again, which is cheap here. Where it is not, [React Compiler](https://react.dev/learn/react-compiler/introduction) remembers results without being asked. In Thane each `computed()` runs when something it read has changed.

## Measured {#measured}

In js-framework-benchmark, React 19.2.0 scores {js-framework-benchmark/score.react} and Thane 0.2.0 scores {js-framework-benchmark/score.thane}. The score is time against the fastest entry, so less is better. Both come from the run with Chrome 158. This site describes 0.4.0, which has no official run yet.

<Chart id="speed" />

One operation makes up a good part of the distance. Swapping two rows of a thousand takes React {js-framework-benchmark/05_swap1k.react} ms and Thane {js-framework-benchmark/05_swap1k.thane} ms. Creating a thousand rows is far closer, with {js-framework-benchmark/01_run1k.react} ms and {js-framework-benchmark/01_run1k.thane} ms.

Size is the plainer difference. The same benchmark app downloads as {js-framework-benchmark/size.react} KB with React and {js-framework-benchmark/size.thane} KB with Thane. React's part of that is paid once: it does not grow with each component, so a large app feels it less.

<Chart id="counter-size" />

A coding agent built one complete app with each framework, from the same written description. A session cost ${agent-benchmark/cost.react-with-vite} with React and Vite, ${agent-benchmark/cost.next-js} with Next.js and ${agent-benchmark/cost.thane} with Thane. The finished apps send {agent-benchmark/script.react-with-vite}, {agent-benchmark/script.next-js} and {agent-benchmark/script.thane} KiB of script. These are medians of three sessions each, so small distances mean little.

Another measurement points the other way. In [the defect benchmark](/benchmarks/defects), a React session wrote about two thirds of what a Thane session wrote, and passed its first check more often. Models know React. Thane has to be explained to them.

## What tells you about a mistake {#mistakes}

| The mistake | React | Thane |
| --- | --- | --- |
| State is changed in place | A rule of the linter, `immutability` | Error `THANE434` |
| A dependency is missing from an effect | A rule of the linter, `exhaustive-deps` | Cannot be made: there is no list |
| A value is worked out once and goes stale | Cannot be made: the component runs again | Error `THANE417` |
| State is copied from state with an effect | A rule of the linter, `set-state-in-effect` | Error `THANE417` |
| A slow, older answer arrives last | Nothing for a load by hand. Query libraries handle it | Error `THANE423` for a load by hand. An async `computed()` drops the answer |
| A failed load is shown nowhere | With `use()` and no boundary, React removes the whole tree, which nobody misses. For a load by hand, nothing | Error `THANE420` |
| An effect has no cleanup | Strict Mode runs effects twice in development, which makes it visible | Not reported. A returned cleanup is error `THANE428` |

React's rules come from [`eslint-plugin-react-hooks`](https://react.dev/reference/eslint-plugin-react-hooks), whose recommended set has them on. “Nothing” means that the documentation names no check that we could find. Where a project runs the linter on every change, the two are close. The difference is that it has to be installed, and Thane's checks are part of the build. A project can turn one of them down too, for all its files at once.

JSX has an advantage of its own here. TypeScript understands it, so a wrong attribute is underlined while you type. Thane reports mistakes in markup from `thane check` and `thane dev`, and your editor alone stays silent about them.

## What React has and Thane does not {#what-react-has}

- **Rendering on a server.** Streaming HTML, hydration and Server Components, with Next.js or React Router around them. React's documentation [recommends starting with such a framework](https://react.dev/learn/creating-a-react-app).
- **Libraries for nearly everything.** Component sets, data grids, editors, charts, drag and drop, forms, animation. Thane has none of its own, and can use those that work on a DOM element.
- **One boundary for many components.** `<Suspense>` for waiting and error boundaries for failing.
- **Updates that can wait.** `useTransition` and `useDeferredValue` keep typing smooth while a heavy screen is prepared.
- **React Native,** for apps on phones that are not web pages.
- **`<ViewTransition>`, `<Activity>` and context.** Thane's router can use view transitions. The other two have no counterpart.
- **Developer tools.** A browser extension with a component tree and a profiler.
- **People.** You can hire someone who knows it, and find an answer to almost any question.
- **A company and many years behind it.** Thane has one author and is not at 1.0.

## Choose React when {#choose-react}

- a server has to render pages for each request;
- your design rests on a component library, or you will need a grid, an editor and a calendar next month;
- many people will work on it, or people will join often;
- the same team also builds for phones;
- nobody wants to explain an unusual choice in three years.

## Thane may fit when {#thane-may-fit}

- the app runs in the browser, with an API behind it;
- what you download matters, as in a widget on somebody else's page;
- state is the hard part, and you want the build to be strict about it;
- a coding agent writes much of the code, and you would like its mistakes to stop at the check;
- you can live with a young framework and [its limits](/docs/concepts/known-limitations).

## Sources {#sources}

Read on 26 December 2026, when React was at 19.3.1. The React file above was built and run with that version.

- React: [`use`](https://react.dev/reference/react/use), [`useEffect`](https://react.dev/reference/react/useEffect), [`<Suspense>`](https://react.dev/reference/react/Suspense), [the linter's rules](https://react.dev/reference/eslint-plugin-react-hooks), [React Compiler](https://react.dev/learn/react-compiler/introduction), [`<StrictMode>`](https://react.dev/reference/react/StrictMode), [creating an app](https://react.dev/learn/creating-a-react-app), [versions](https://react.dev/versions)
- Speed and size: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), and [our page about it](/benchmarks/js-framework-benchmark)
- Counters: [App size](/benchmarks/app-size). Agents: [the agent benchmark](/benchmarks/agents) and [defects](/benchmarks/defects)
