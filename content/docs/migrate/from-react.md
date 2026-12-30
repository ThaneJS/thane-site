---
title: Moving from React to Thane
description: Where each React hook and habit goes in Thane, one invoice written in both, the mistakes the build stops, and a checklist for a real app.
order: 10
checked: 2026-12-27
errors: [THANE417, THANE404, THANE006, THANE423, THANE428]
related: [/compare/react, /docs/migrate/into-an-existing-page, /docs/guide/components, /docs/guide/loading-data, /docs/guide/shared-state]
keywords: [react, jsx, hooks, useState, useEffect, useMemo, next.js]
---

A React component is a function that runs again each time its state changes. A Thane component is a function that runs once. Most of what feels strange in the first week follows from that one difference, and so do most of the errors the build will show you.

This page is written for someone who knows React 19 with hooks. If you are still deciding, [Thane and React](/compare/react) has the measurements, and the reasons to stay with React.

## Where things go {#where-things-go}

| In React | In Thane |
| --- | --- |
| A function component | `defineComponent()`, exported under its name |
| `<Invoice id={4} />` | `${Invoice({ id: 4 })}`: a component is called |
| JSX, `className`, `htmlFor`, `onClick` | An `html` template with HTML's own names: `class`, `for`, `@click` |
| `useState` | `signal()`: `count()` reads and `count(1)` writes |
| A value worked out while rendering, `useMemo` | `computed()` |
| State that starts again when a prop changes | `linked()` |
| `useEffect` that keeps something outside in step | `effect()`, with `onCleanup()` for what it has to undo |
| `useEffect(…, [])` | `onMount` in the object the component returns |
| `use()` with `<Suspense>`, or a query library | `computed(async …)`, shown with `when()` |
| `useActionState`, or a save with a pending flag | `action()`, which has `pending()` and `error()` |
| `useOptimistic` | [`optimistic()` of the loaded value](/docs/recipes/optimistic-updates) |
| `useRef` for an element | `ref()` |
| `useRef` for a value that nothing shows | A `let` in the setup |
| `useContext`, `useReducer`, a store library | Signals in a module: [shared state](/docs/guide/shared-state) |
| A custom hook | A function that makes signals, called in the setup |
| `useCallback`, `memo` | Nothing. No function runs again, so nothing has to be kept from running |
| `children` | A prop of the type `Fragment` |
| `cond ? <A /> : <B />` | `when(cond, A, B)` with templates |
| `items.map(…)` with `key` | `repeat(items(), (item) => …, { key: 'id' })` |
| `value` with `onChange` | `bind:value=${…}` on the field |
| `createPortal` | [A second mount, or a `<dialog>`](/docs/recipes/render-outside-the-parent) |
| `lazy()` | [A page that loads with its route](/docs/recipes/lazy-pages) |
| React Router, the Next.js router | `defineRoutes()` in `thane/router` |
| `createRoot().render()` | `mount()` |

## The same component in both {#the-same-component}

An invoice with a form that adds a line, a button that removes one, and a total.

<Example id="from-react" />

Look at `total` first. In React it is a plain constant, because the whole function runs again when `lines` changes. In Thane the function will not run again, so the constant becomes a `computed()`.

Then look at the fields. React's field shows `value` and reports with `onChange`, and Thane's `bind:value` does both. The signal it is given holds text, so the amount is turned into a number where it is used, as it is on the React side.

The rest is close. The list is replaced by a new array and never changed in place, the line gets a function to call, and a key says which row is which.

## What works differently {#what-works-differently}

### The function around the template runs once {#the-setup-runs-once}

In React you may write `const total = price * hours` anywhere above the `return`. In Thane that line is worked out when the component is made, and never again. The build stops there:

<Example id="thane417" />

Two ways out. Read the signals in the template, where each read is followed, or wrap the sum in a `computed()` when more than one place needs it.

### Props are read where they are used {#props}

Taking props apart in the parameter list is what everyone writes in React. Thane passes one `props` object, and each read of it is followed. A prop copied into a constant is a copy:

<Example id="thane417-props" />

### A signal is called to be read {#signals-are-called}

`count` in React is a number. In Thane it is a function that holds one, and the brackets are the read. You will forget them. The message names the place, in a text, in an attribute and in a condition:

<Example id="thane414-condition" />

The gain is that there is no array of dependencies. An `effect()` or a `computed()` follows what it called, and `untrack()` reads without following.

### Conditions and lists are not JavaScript expressions {#conditions-and-lists}

JSX is an expression, so `&&`, a ternary and `.map()` can return it. An `html` template is compiled, and the compiler has to see which part comes and goes:

<Example id="thane404-map" />

[Conditionals](/docs/guide/conditionals) and [lists](/docs/guide/lists) have every form.

### Loading is not an effect {#loading}

The hand-written load, `useEffect` with `fetch` and a setter, is the habit to drop first. React's own documentation shows [how such an effect has to ignore a late answer](https://react.dev/reference/react/useEffect#fetching-data-with-effects) and recommends a framework or a query library over it. Thane refuses the effect:

<Example id="thane423-effect" />

An async `computed()` aborts the older request and drops its answer. It keeps the last value while it loads the next, and it holds the error when a load fails.

### An effect returns nothing {#effects}

A cleanup is registered with `onCleanup()`, next to what it undoes. A returned function is ignored, so returning one is an error:

<Example id="thane428" />

Effects are also rarer here. An effect that copies one value into another is a `computed()` or a `linked()`, as React's page [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) says of its own.

### A write is there on the next line {#writes}

After `setCount(1)`, the variable `count` still holds the old number until the next render. After `count(1)`, `count()` is `1`, and the text in the page has changed. Two writes are therefore two updates. Put them in a `batch()` when nothing should see the state between them.

### Names that will catch you {#names}

<Example id="thane006-on-click" />

| You type | You need |
| --- | --- |
| `<div />` and `<>…</>` | `<div></div>`, and elements side by side (`THANE009`) |
| `Hello {name}` | `Hello ${name()}` (`THANE433`) |
| `key={item.id}` on the element | `{ key: 'id' }` as the last argument of `repeat()` (`THANE006`) |
| `({ id, name }) => …` for a row | `(item) => …`, one plain name (`THANE010`) |
| An early `return` for the empty case | One `return`, and a `when()` in it (`THANE412`) |
| `export default` | `export const Invoice = …` (`THANE409`) |
| `onChange` for each key press | `@input`: `change` is the browser's event, which fires when the field is left |

## What has no equivalent {#no-equivalent}

- **Rendering on a server.** Thane has no server components, no streaming and no hydration. A build can [write pages as HTML](/docs/guide/prerendering), which fits a page that is the same for every visitor. For a Next.js app whose pages differ by request, this ends the matter.
- **Error boundaries.** An async `computed()` and an `action()` hold their own errors, and `when()` shows them. Nothing catches an exception thrown while a subtree is built.
- **One loading state for a subtree.** `<Suspense>` waits for everything below it. In Thane each component shows its own load, or a parent loads and passes the data down.
- **Interruptible updates.** There is no `useTransition` or `useDeferredValue`. An update is small and runs to its end. For typing into a field that filters a long list, [debounce the input](/docs/recipes/debounce-an-input).
- **Context.** Props, or a module that both components import. [Passing state deep](/docs/recipes/pass-state-deep) weighs them.
- **React Native, and every package that exports React components.** This is the largest item on most lists: component libraries, form libraries, editors, charts. A package that works on a DOM element [still works](/docs/recipes/use-a-dom-library).
- **The React DevTools.** [Debugging](/docs/recipes/debugging) is done with the browser's own tools and `thane check`.

## A checklist for a real app {#checklist}

1. **Look for reasons to stop.** Rendering on a server, React Native, an audience on [older browsers](/docs/reference/browser-support), or a component library that you cannot replace. Any one of them is enough.
2. **Sort `package.json`.** Packages without React in them (dates, validation, an HTTP client) stay. List the others with what will take their place.
3. **Start with one part of one page.** Put it [in the page you have](/docs/migrate/into-an-existing-page), with React around it. A custom element is the border between the two.
4. **Move state before markup.** Turn a reducer or a store into a module of signals and functions. It has no markup in it, so [it can be tested](/docs/recipes/test-state) before any component is moved.
5. **Move the leaves first.** A component without children moves alone, and its props become the same props.
6. **Rewrite each load and each save.** An effect that fetches becomes an async `computed()`, and a handler that saves becomes an `action()`. Expect to delete the flags for loading and error.
7. **Move the routes last,** in one go. A page has one router, and it should be React's until the final page has moved.
8. **Run `bunx thane check` after each file.** Its `fix:` lines answer most of this page.
9. **Keep the end-to-end tests.** They see the page and not the framework, so they are the proof that a part still works. Tests of single components [have to be rewritten](/docs/recipes/test-a-component).
10. **Measure before and after.** [Measuring the bundle](/docs/recipes/analyse-the-bundle) says how. The figures on this site come from small apps, and yours is the one that counts.

## Try it {#try-it}

The [tutorial](/learn) has a lesson that hands you a card pasted from a React project, to mend from the error messages alone. The [counter](/examples/counter) and the [shop](/examples/advanced-store) are complete apps to read.
