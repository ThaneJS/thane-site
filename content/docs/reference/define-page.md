---
title: definePage
heading: definePage()
description: Makes the component of a route. It knows its pattern, so its parameters have types, and it can load data before it is shown.
group: API of thane
order: 204
since: 0.3.0
checked: 2026-12-27
errors: [THANE424]
related:
  - /docs/guide/routing
  - /docs/guide/loading-data
  - /docs/reference/define-routes
  - /docs/reference/page-context
  - /docs/recipes/not-found-and-error-pages
---

<Signature of="definePage" />

The page at `/trains/0915` needs two things that a component does not have: the `0915`, and the train that goes with it. So `definePage()` takes the pattern first, and from it come the names and types of the parameters. Between the pattern and the setup there is room for a function that loads.

## Parameters {#parameters}

It is called as `definePage(pattern, setup)` or as `definePage(pattern, load, setup)`.

| Parameter | Type | What it is |
| --- | --- | --- |
| `pattern` | a route of the app, `'notFound'`, `'error'` or `'loading'` | The key that the page has in `defineRoutes()`. A pattern that is not in the table is a type error |
| `load` | `(route, signal) => Data \| Promise<Data>` | Fetches what the page shows. Optional. A page for `'loading'` cannot have one |
| `setup` | `(ctx) => template` or `(ctx) => { … }` | As in `defineComponent()`: it runs once and returns a template, or an object with `template`, `styles`, `onMount` and `onDestroy` |

The setup's context is a `PageContext`, and a `LoadedPageContext` when there is a `load`:

| Member | Type | What it is |
| --- | --- | --- |
| `root` | `HTMLElement` | The element the page is mounted in, which is the `<router-outlet>` |
| `route` | see below | The address that was opened |
| `data` | `NonNullable<Data>` | What `load` gave. A plain value and not a signal |

`route` has these fields, for the setup and for `load`:

| Field | Type | What it is |
| --- | --- | --- |
| `params` | an object of strings | The parts of the pattern, decoded: `/labels/Half%2FMoon` gives `Half/Moon` |
| `search` | an object | The query, read by the route's `search` schema. Without a schema it is empty |
| `searchParams` | `URLSearchParams` | The query as the browser has it |
| `path` | `string` | The path as it stands in the address, still encoded |
| `pattern` | `string` | The route's key, `/trains/:id` |
| `hash` | `string` | The part after `#`, with the `#` |
| `title` | `string` | The document title that the route's `meta` has set, for the setup to read |
| `state` | `unknown` | `history.state` of the entry |
| `error` | `unknown` | What was thrown. For the `'error'` page only |

## Returns {#returns}

A `Page`, which the route table takes as a `component`. Only the router mounts it. It cannot be called in a template, and `mount()` refuses it.

## Example {#example}

<Example id="api-define-page" />

`route.params.room` is a `string`, and `route.params.floor` would be an error, since the pattern has no `:floor`.

## Usage {#usage}

### Load before the page is shown {#load}

The router runs `load` while the page before it stays where it is. What comes back decides which page is next: data mounts this one, `null` or `undefined` the `notFound` route, and a throw the `error` route.

<Example id="api-define-page-load" />

Pick the train to Bristol, the cancelled one and the one without information. The address is the train's in all three cases, so a reload tries it again. When the user goes somewhere else in the meantime, `signal` is aborted, and a `fetch` that was given it stops.

### Read the query with its types {#search}

A schema in the route table says what the query may hold. The page reads `route.search`, and every field has a value, whatever stood in the address.

<Example id="api-search-schema" />

### Hand the page to a function {#helpers}

When a setup becomes long, move a part of it out. `LoadedPageContext` is the type of its parameter, and the pattern in it keeps the parameters typed.

<Example id="api-loaded-page-context" />

## Caveats {#caveats}

- **A new address is a new page.** From `/trains/0915` to `/trains/1005` the page is destroyed, `load` runs, and the setup starts again. So does a change of the query, and going back or forward. State that should outlive it belongs in a module.
- **A changed hash is not a navigation.** The page stays, and `route.hash` keeps the value it was opened with.
- **`load` starts after the code of the page has arrived,** and after `canEnter` has said yes. It does not run in parallel with the chunk.
- **`:host` in its styles is the outlet.** The page has no element of its own.
- **A loaded page does not refresh itself.** `data` is the answer of one moment. To load again in place, use an `effect()` with a signal that the fetch depends on.

## Common mistakes {#common-mistakes}

A page is mounted at its own pattern. Under another key its parameters would have other names, and the type of `component` says so:

<Example id="api-define-page-other-pattern" />

A `fetch` in `load` without the signal runs on after the user has left. The build warns:

<Example id="thane424" />
