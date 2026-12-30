---
title: What Thane is
heading: What is Thane?
description: Thane is a TypeScript framework for apps that run in the browser. Its build refuses code whose page would not follow its state.
order: 10
checked: 2026-12-30
related: [/docs/start/quick-start, /docs/start/tour, /compare, /docs/concepts/known-limitations]
---

Thane is a framework for web apps that run in the browser. You write components in TypeScript files: state in signals, markup in `html` templates. A build turns each template into code that writes to the page, and stops at code whose page would go stale.

<Example id="what-is-thane-split-bill" />

## What a component looks like {#a-component}

A component is a function that runs once and returns a template. In the example above:

- `signal()` holds a value. `people()` reads it, and `people(4)` writes it.
- `computed()` holds a value that is worked out from others. `each` follows the bill and the number of people, and no handler has to remember to update it.
- A `${…}` in the template that reads a signal follows it. When `people` changes, the browser is asked to write the texts that show it and nothing else.
- `@click` and `bind:value` are the event and the field.

The file ends in `.ts` and holds only TypeScript: there is no JSX and no file format to learn. Your editor, your formatter and TypeScript itself read it as it stands.

## What the build makes of it {#the-build}

The build parses each template, finds the places that change, and writes the code that updates them. The browser is given the fixed markup once, and clones it for each instance.

<Compiled id="counter" />

The function around the template never runs a second time, so there is no virtual DOM to compare and no list of dependencies to keep. An app carries the parts of Thane that it uses. For a counter that is {app-size/counter.thane} KB of script in all, minified and gzipped, and [the size table](/benchmarks/app-size) has larger apps.

## What the build refuses {#what-it-refuses}

Most mistakes with state look the same from outside. The page is right when it opens and wrong after the first change, and nothing reports an error. This is one of them, and Thane's build stops at it:

<Example id="what-is-thane-read-once" />

`thane check` finds these without building. It knows a signal that is shown without its call and an array that is changed in place. It also knows a request whose failure nothing shows, and a link to a path that no route has. Each message has a `fix:` line with the code to write, for a person or for [a coding agent](/docs/agents/overview). [The error list](/errors) has them all.

The build reads code, so it cannot find everything. A few mistakes show only in a running app, where a development build reports them. What is not caught at all is listed under [known limitations](/docs/concepts/known-limitations).

## What comes with it {#what-comes-with-it}

| Part | Where to read about it |
| --- | --- |
| Conditionals, lists, forms and events in templates | [Templates](/docs/guide/templates) |
| Loading and saving, with their pending and failed states | [Loading data](/docs/guide/loading-data) |
| A router with typed links, page heads and lazy pages | [Routing](/docs/guide/routing) |
| Styles that are scoped to their component | [Styling](/docs/guide/styling) |
| A development server, a production build and a checker | [The command line](/docs/reference/cli) |
| Pages written as HTML at build time | [Prerendering](/docs/guide/prerendering) |
| Markdown files as pages, with a feed and copies for agents | [Texts in Markdown](/docs/guide/markdown) |

An app that never loads data does not download the code for it, and the same goes for the router.

## What it does not do {#what-it-does-not-do}

- **It renders nothing on a server.** A build can write each page with its content, which suits pages that are the same for everyone. HTML that is made for each request is [not supported](/docs/recipes/server-rendering).
- **It has no context, provider or injection.** State that several components need is a signal in a module that they import. See [Shared state](/docs/guide/shared-state).
- **It does not support old browsers.** Chrome 120, Firefox 117, Safari 17.2 and Edge 120 are the first that work.
- **It builds with one exact version of Bun.** The apps it makes are plain files and need neither Bun nor Node.
- **It is young.** The version is below 1.0 and [upgrades have breaking changes](/docs/project/upgrading). Component libraries written for React, Vue or Angular do not run in it. A library that takes a DOM element [does](/docs/recipes/use-a-dom-library).

## Is it for you? {#is-it-for-you}

It fits an app that lives in the browser and has a lot of state: a dashboard, a booking form, an editor, an internal tool. It also fits code that is partly written by a coding agent, because the check answers with the line to write.

Choose something else when a server has to render each page for each visitor, or when you depend on a component library. The same goes when you need years of answers to search through. [The comparison](/compare) goes through six frameworks one by one.
