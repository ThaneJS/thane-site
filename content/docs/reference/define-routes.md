---
title: defineRoutes
heading: defineRoutes()
description: The route table of an app. It says which page each path shows, what its head holds, who may enter it, and what shows meanwhile.
group: API of thane/router
order: 230
since: 0.2.0
checked: 2026-12-27
errors: [THANE413, THANE437]
related:
  - /docs/guide/routing
  - /docs/reference/define-page
  - /docs/reference/mount
  - /docs/recipes/guards-and-redirects
  - /docs/recipes/lazy-pages
---

<Signature of="defineRoutes" />

One object holds every address of the app. The build reads it as well as the browser. It makes the types of `navigate()` and `href()` from it, checks every link against it, and writes an HTML file for each path without a parameter. By convention it is the default export of `routes.ts`.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `routes` | an object | The table. Its keys are paths and three names |
| `options` | `{ meta, customMeta }` | Optional. What is the same for the whole site |

### The keys {#keys}

| Key | Required | What it is |
| --- | --- | --- |
| `'/about'`, `'/walks/:id'` | no | A path. A part that starts with `:` stands for any one value |
| `notFound` | yes | Shown at an address that no path matches, and when a page's `load` gives nothing |
| `error` | no | Shown when a page fails: its code does not arrive, or its guard, its `load` or its setup throws |
| `loading` | no | What shows while a page is on its way |

### A route {#a-route}

A route that shows something has a `component`:

| Property | Type | What it does |
| --- | --- | --- |
| `component` | a page, a component, or a function that imports one | What the outlet shows. The function makes it a file of its own, fetched when it is needed |
| `meta` | `RouteMeta`, or a function of the route | The document's head while this route is open |
| `search` | a `SearchSchema` | What the query may hold, and the types a page reads it with |
| `canEnter` | `(route) => boolean \| path`, or a promise of one | Whether the page may be entered. Runs before its code is fetched |

A route that shows nothing has one property, `redirectTo`: a path, or a function of the route that gives one.

### What `canEnter` answers {#can-enter}

| Answer | What happens |
| --- | --- |
| `true` | The page is loaded and shown |
| a path | The user goes there instead, and the address that was refused is not in the history |
| `false` | The page on the screen stays, with its own address. On a first visit there is none, and `notFound` shows |
| a throw, or a promise that rejects | Nobody is let in. The `error` route shows |

### The loading bar {#loading}

`loading` is a bar with these members, a page of your own as `{ component, delay }`, or `false` for nothing at all.

| Member | Type | Default | What it is |
| --- | --- | --- | --- |
| `color` | `string` | the colour of the text | Any colour of CSS, a variable too |
| `height` | `string` | `'3px'` | Any length of CSS |
| `label` | `string` | `'Loading'` | What a screen reader calls the bar |
| `delay` | `number` | `200` | How many milliseconds a page may take before anything shows |

An app in which some page has a `load` gets the bar without asking. In any other app it appears once `loading` is written, and `loading: {}` is enough.

### The options {#options}

| Option | Type | What it is |
| --- | --- | --- |
| `meta` | `SiteMeta` | The site's URL, the template of the titles, and a default for every head field |
| `customMeta` | an object of `CustomMetaField` functions | Head fields of your own, by name |

## Returns {#returns}

The table, for `mount()`: `mount(Shell, { routes })` with a frame around the pages, `mount(routes)` without.

## Example {#example}

<Example id="api-define-routes" />

The third link has an old address, and the path above the page shows where it ended up. The fourth walk does not exist: its `load` gives nothing, so `notFound` shows at that address.

## Usage {#usage}

### Pages for some people only {#guards}

A guard answers with the path to go to. After signing in, the user is sent on, and the back button does not run into the refused page.

<Example id="api-define-routes-guard" />

A guard keeps a page from being shown. It does not protect data, which the server has to do itself, as everything in the browser can be read there.

### A bar for slow pages {#slow-pages}

The page on the screen stays until the next one is complete. When that takes longer than `delay`, the bar says that something is happening.

<Example id="api-define-routes-loading" />

### A loading page of your own {#loading-page}

It lies over the page on the screen, in a box that its styles can shape. The route it reads is the one that is on its way, so it can say where the user is going.

<Example id="api-define-routes-loading-page" />

Whatever `z-index` the app uses, this page is above it. `component` is the page itself here, as an `import()` would have to be waited for, and the page has no `load` of its own.

### The query of a route {#query}

<Example id="api-search-schema" />

## Caveats {#caveats}

- **An exact path wins.** `/walks/new` is found before `/walks/:id`, wherever it stands. Between two patterns that both match, the first one is taken.
- **The first part of a path is fixed.** `/:slug` would match every address of the site, and is refused. Give it a word in front, as in `/pages/:slug`.
- **A trailing slash makes no difference** to the match, and `route.path` keeps it.
- **An empty part is no value.** `/walks/` is not `/walks/:id` with an empty `id`.
- **The whole path is compared.** The router has no option for an app in a folder of its site, which is the subject of [base paths](/docs/recipes/base-path).
- **Ten redirects in a row are the end.** A loop stops there, with an error in the console of a development build.
- **Keep the table readable for the build.** A spread of another file's routes is fine. With the result of a function in it, such as `...makeRoutes()`, the paths are known to nobody before the app runs, and the types accept any path.

## Common mistakes {#common-mistakes}

The build reads the paths of the table, and compares the links of every template with them. After a route is renamed, this is what finds the links that were left behind:

<Example id="thane437" />

A page is written for one pattern, so moving it to another is a change in two files:

<Example id="api-define-page-other-pattern" />

`import('./pages/Walks.js')` gives a module, and a route wants a page. The type error says how to pick it: `.then((m) => m.WalkPage)`. An import that renames `defineRoutes` is `THANE413`.
