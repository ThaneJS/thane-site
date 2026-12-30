---
title: Questions people ask
description: Short answers about what Thane is, whether to use it, what it needs, and how it compares with what you know.
order: 50
checked: 2026-12-30
keywords: [FAQ, production ready, is Thane fast, SSR, SEO, Node, Vite, Lit, JSX, licence]
related:
  - /docs/start/what-is-thane
  - /docs/project/troubleshooting
  - /compare
  - /community
---

## Is Thane ready for production? {#production-ready}

It is below version 1.0, so names and forms still change between releases, and you should be ready to follow them. The code is tested in three browser engines for each change. What it does not have yet is years of use by many teams, or an ecosystem around it.

A dashboard, an internal tool or a site that one team looks after is a reasonable place to begin. If a framework change would be expensive for you, wait for 1.0. [Versioning](/docs/project/versioning) says what you can rely on until then.

## Is Thane fast? {#fast}

Yes: in the public js-framework-benchmark it scores {js-framework-benchmark/score.thane}, where 1.00 is the fastest time in every test. Code written by hand without a framework scores {js-framework-benchmark/score.vanilla-javascript} in the same run, Solid {js-framework-benchmark/score.solid} and React {js-framework-benchmark/score.react}.

Of the {js-framework-benchmark/rank.entries-without-note} entries without a note, Thane is the first. The three entries ahead of it have [a note](/benchmarks/js-framework-benchmark#notes): their apps do part of a framework's work by hand. Those are figures of Thane 0.2.0, and 0.4 is level with it.

Such a test measures the updating of large tables, which few apps do, so choose a framework for more than this. The method and every number are on [the benchmark's page](/benchmarks/js-framework-benchmark).

## How is Thane different from React? {#react}

A React component runs again when its state changes, and React compares the result with the last one. A Thane component runs once, and each place in its template follows the signals it reads. That leaves no hooks, no dependency lists and no memoising, and it leaves out JSX too: templates are HTML in a tagged template literal.

React has what Thane lacks, most of all libraries and people who know it, and it renders on a server. [Coming from React](/docs/migrate/from-react) has the same components in both.

## How is Thane different from Solid? {#solid}

The model is close: signals, a component that runs once, and code that writes to the DOM directly. Solid uses JSX and does more, with server rendering, stores, context and boundaries for loading. Thane is smaller, uses plain `.ts` files, and stops the build at reactive mistakes that Solid reports through a linter or while the app runs.

The two are compared point by point under [Thane and Solid](/compare/solid).

## Is Thane like Lit? {#lit}

Only in how a template looks. Both write HTML in an `html` tagged literal, but a Lit component [is a standard web component](https://lit.dev/docs/), and a library in the page renders its templates. Thane compiles a template during the build, and what is left has no template in it. Its components are no custom elements and have no shadow root.

This was read in Lit's documentation on 26 December 2026. To offer a Thane component to other frameworks as a custom element, see [custom elements](/docs/recipes/custom-elements).

## Can I use JSX? {#jsx}

No. A template is HTML in an `html` tagged literal, in a normal `.ts` file. What React or Vue write in a tag is a build error that names the form to use. The reasons and the price are under [design decisions](/docs/concepts/design-decisions#no-jsx).

## Does Thane render on a server? {#server-rendering}

No. Nothing is rendered for a request, and there is no hydration. A production build can write each page as HTML with the content it shows. That covers pages that are the same for everyone, such as documentation, a shop window or a blog.

For pages that differ by visitor, load the difference in the browser, or choose a framework with a server. [Server rendering](/docs/recipes/server-rendering) goes through the cases.

## Can search engines read an app made with Thane? {#seo}

Yes, when you prerender it. With `thane build --prod --prerender`, each page is an HTML file with its content, title, description and link preview. A crawler needs no JavaScript to read it. For a route with a parameter, [the build file](/docs/guide/build-file#pages) says which pages there are. A `sitemap.xml` with all of them is written too.

What goes into the head of a page is under [titles and search engines](/docs/guide/head-and-seo).

## Do I need Bun? {#bun}

To build, yes: each version of Thane needs one exact version of Bun, on your machine and in your workflow. You can keep npm, pnpm or Yarn for installing packages, and add Bun as one of them. What you publish is plain files, so the server needs neither Bun nor Node.

How to add it to a project that has only Node is in [the command line](/docs/reference/cli#bun).

## Can I use Thane with Vite or webpack? {#vite}

No. The compiler is part of the `thane` command, which also bundles, serves and checks the app. There is no plugin for another build tool. An app that is built with something else can still show a Thane app: build it separately, and [load it into the page](/docs/recipes/embed-in-a-page).

## Can I use Thane without a build step? {#no-build}

No. A template does nothing until it is compiled, so there is no file to load from a script tag. To try Thane without installing anything, open [the playground](/playground): it runs the compiler in your browser.

## Which npm packages work with Thane? {#npm-packages}

Those that run in a browser and do not depend on another framework's components: dates, charts, editors, maps, validation. A library that wants a DOM element gets one from a `ref()`, and is told to clean up with `onCleanup()`. Component libraries for React, Vue, Svelte or Angular do not work.

A map and a chart, wired up in this way, are in [using any DOM library](/docs/recipes/use-a-dom-library).

## Can I add Thane to a page I already have? {#existing-page}

Yes. `mount(App, { target: element })` puts a component into any element of a page, and leaves the rest of the page alone. You can add several, and they can share a store when they are in one build.

A plan for moving a page over part by part is under [into an existing page](/docs/migrate/into-an-existing-page).

## Do coding agents know Thane? {#coding-agents}

Not from their training, or only the older forms. That is why the package has a guide of under 3,000 words with every form the compiler accepts. It is also why each error of Thane's has a line that says what to write. An agent that reads the first and runs `thane check` can work on a Thane app.

[Set up an agent](/docs/agents/set-up-an-agent) takes a few minutes. What it costs and how well it goes were measured, and the figures are under [benchmarks](/benchmarks/agents).

## What does "if it builds, it updates" mean? {#the-promise}

That the build refuses the mistakes that leave a page showing old state: a signal read once, an array changed in place, an answer that arrives too late. In most tools such code builds, and the page is wrong later. {build-checks/rules} numbered rules say what is covered.

It is not a claim that every mistake is found. The ones that are known to get past are listed under [known limitations](/docs/concepts/known-limitations#not-reported).

## What does Thane cost, and who makes it? {#licence}

Nothing: it is open source under the MIT licence. It is written by Tim Louw, and the source is [on GitHub](https://github.com/thanejs/thane). To help, see [contributing](/docs/project/contributing).
