---
title: Type-check your links
heading: Type-check links and routes in Thane
description: The route table is the source of every address. A link to a page that does not exist, or without its parameter, does not build.
group: Routing
order: 870
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [type-safe routing, broken links, route params, autocomplete, href]
comingFrom:
  react: "TanStack Router, or the generated `href()` of React Router's framework mode."
  vue: "Typed routes of `unplugin-vue-router`, or `typedPages` in Nuxt."
  svelte: "`resolve()` from `$app/paths` in SvelteKit, with generated types."
  solid: "The Solid version of TanStack Router. `<A href>` takes any string."
  angular: "`routerLink`, which takes a string or an array of commands."
related: [/docs/guide/routing, /docs/recipes/filters-in-the-url, /docs/reference/href, /docs/reference/route-paths]
---

Rename a route in a large app, and the question is who still links to the old address. Here the build knows. The page below has a link, a button and a list of places, and each address in them is held to the table.

<Example id="typed-routes" />

## How it works {#how-it-works}

### Links are read by the build {#links}

A plain `<a href="/rooms/attic">` is compared with the routes, wherever the path is written: in the template, in a variable, in a list. One that no route answers stops the build:

<Example id="thane437" />

### Parameters go through `href()` {#href}

`href('/rooms/:id', { id })` takes the pattern of a route and a value for each of its parameters. The values are encoded for you, so a room called "A/B" does not become two parts of a path. A name that the route does not have is an error, and the editor completes the right one.

<Example id="typed-routes-misspelt" />

`navigate()` takes the same two arguments, for a button or for code. The search values of the route go in the same object: `view` is `'day'` or `'week'` here, because its schema says so.

### The page has the other end {#the-page}

`definePage('/rooms/:id', ({ route }) => …)` gets `route.params.id` as a string and `route.search.view` as one of the two words. A pattern that is not in the table is refused, and so is a page that is mounted at another pattern than its own.

### Where the types come from {#generated}

`thane dev`, `thane check` and `thane build` read your `defineRoutes()` and write a small `.d.ts` file to `.thane/types`. The `tsconfig.json` of a new project includes it. After you have changed the table by hand and before anything else has run, `thane types` brings your editor up to date.

## Variations {#variations}

### A variable that holds an address {#a-variable}

`RoutePaths` is the type of all paths of the app. Use it for a prop such as `backTo`, or for a menu that is data. A string from elsewhere does not fit, and TypeScript tells you at the place where it comes in.

### Routes in several files {#several-files}

Spread them into the table: `...adminRoutes`. The build follows an imported constant. It cannot follow a function that makes routes while the app runs, and then it lets every path pass.

## Pitfalls {#pitfalls}

- **Gluing a path together.** `` `/rooms/${id}` `` is a string, and it is not encoded. An id with a slash or a question mark leads elsewhere.
- **Links that leave the app.** A path that your server answers, such as `/feed.xml` or a sign-out page, gets `rel="external"`. The browser then opens it, and the check passes it by. A path that arrives in data is not checked at all.
- **`.thane/types` in the repository.** It is generated, so it belongs in `.gitignore`. In a CI job, run `thane check`, which writes it before it reads your code.
