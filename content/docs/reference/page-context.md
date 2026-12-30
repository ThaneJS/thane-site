---
title: PageContext
description: The type of what the setup of a page is given, with the route that was opened. Its parameters are typed by the pattern of the page.
group: Types of thane
order: 341
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/define-page
  - /docs/reference/loaded-page-context
  - /docs/reference/define-routes
  - /docs/guide/routing
---

<Signature of="PageContext" />

In a page, `route.params.shelf` is typed because `definePage()` was given the pattern. A function outside the page has no pattern to go by. `PageContext<'/shelves/:shelf'>` gives it the same knowledge.

## Members {#members}

| Member | Type | What it is |
| --- | --- | --- |
| `route` | the route, typed by the pattern | The address that was opened |
| `root` | `HTMLElement` | The element that holds the page, the `<router-outlet>` |

What `route` holds:

| Field | Type | What it is |
| --- | --- | --- |
| `params` | one `string` for each `:name` | The parts of the address, decoded. One that cannot be decoded, such as `100%`, is given as it stands |
| `search` | what the route's `search` schema gives | The query, with its types. Empty without a schema |
| `searchParams` | `URLSearchParams` | The query, unread |
| `path` | `string` | The path as it stands in the address: `/%C3%BCber` on the route `/über` |
| `pattern` | the pattern | Which route it is |
| `hash` | `string` | From the `#` on, or empty |
| `title` | `string` | The document title that the route's `meta` has set |
| `state` | `unknown` | `history.state` of the entry |
| `error` | `unknown` | What failed. `PageContext<'error'>` alone has it |

`PageContext<'notFound'>` and `PageContext<'loading'>` belong to the pages of those names. The loading page reads the route that is on its way.

## Example {#example}

Two pages show where a shelf is. The function takes the `route` of either, and may read `params.shelf`, since both patterns have it.

<Example id="api-page-context" />

## Caveats {#caveats}

- **It describes one moment.** The route of a page does not change while the page is there: another address is another page. What follows the address is `currentPath()`.
- **A page that loads has more.** Its context is a `LoadedPageContext`, which adds `data`.
- **`load` is given the route itself.** Its first parameter is what `PageContext` has as `route`, and TypeScript types it without your help.
