---
title: SearchSchema
description: The query parameters of a route, each with the parser that reads it. It gives route.search its types, and href() what it accepts.
group: Types of thane/router
order: 383
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/recipes/filters-in-the-url
  - /docs/reference/search-parser
  - /docs/reference/href
  - /docs/reference/define-page
---

<Signature of="SearchSchema" />

Filters, a sort order, the number of a page: when these are in the address, a reload keeps them and a link can carry them. The route says once which parameters there are. From then on the page reads values with types, and links are checked.

## Members {#members}

One for each parameter. The key is its name in the address, and the value is a `SearchParser`:

| Helper | The page reads |
| --- | --- |
| `searchString('')` | a `string` |
| `searchNumber(1)` | a `number` |
| `searchFlag()` | a `boolean` |
| `searchOneOf(['price', 'year'], 'price')` | one of the words |
| a function of your own | the type its result is declared with |

Without a fallback, a value may be `undefined`.

## Example {#example}

<Example id="api-search-schema" />

The schema is a constant here, for the sake of its name. Written into the route directly, it needs no type at all.

## Caveats {#caveats}

- **Another query is another visit.** Following a link to `?page=2` makes the page again, with new values. To change the address and keep the page, call `history.replaceState()` as in the example of `searchString()`.
- **What the schema does not name is not read.** `route.searchParams` still has every parameter.
- **`href()` refuses a name that is not in it,** and a value of another type.
- **A parser is a call.** `page: searchNumber`, without its brackets, is accepted, and the page reads an `unknown`.
