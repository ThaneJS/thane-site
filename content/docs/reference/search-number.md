---
title: searchNumber
heading: searchNumber()
description: Reads a number from the query of an address, such as ?page=3, and gives the fallback for anything that is none.
group: API of thane/router
order: 282
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/search-schema
  - /docs/recipes/pagination
  - /docs/reference/href
  - /docs/reference/search-parser
---

<Signature of="searchNumber" />

Everything in an address is text. `route.searchParams.get('page')` is `'3'`, or `null`, or whatever somebody typed. This gives a number, or the fallback.

## Parameters {#parameters}

| Parameter | Type | Default | What it is |
| --- | --- | --- | --- |
| `fallback` | `number` | none | The value when the parameter is missing, empty, or not a number |

## Returns {#returns}

A `SearchParser<number>`, or a `SearchParser<number | undefined>` without a fallback.

## Example {#example}

Type something that is not a number, or empty the field:

<Example id="api-search-number" />

## In a route {#in-a-route}

The number of the page is one of three values here. The link to the next page adds one to it, which works because it is a number and not a text.

<Example id="api-search-schema" />

## Caveats {#caveats}

- **It checks that it is a number, and nothing more.** `?page=-1` and `?page=2.5` pass, and so does `?page=1e3`. Keep it in your own range where you use it: `Math.max(1, Math.floor(page))`.
- **Call it, also without a fallback.** With `page: searchNumber` in the schema, the function itself is taken for the parser. The build says nothing, and `route.search.page` is `unknown` in the page.
- **It is not for an id in the path.** Values of `/orders/:id` are in `route.params`, and are strings.
