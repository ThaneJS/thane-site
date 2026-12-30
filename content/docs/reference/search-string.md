---
title: searchString
heading: searchString()
description: Reads a text from the query of an address, such as ?q=fern. For the search schema of a route.
group: API of thane/router
order: 280
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/search-schema
  - /docs/reference/search-one-of
  - /docs/reference/href
  - /docs/recipes/filters-in-the-url
---

<Signature of="searchString" />

A search page reads what to look for from `?q=fern`. The parameter may be missing, and the page has to say what that means. With a fallback, `route.search.q` is a `string` in every case.

## Parameters {#parameters}

| Parameter | Type | Default | What it is |
| --- | --- | --- | --- |
| `fallback` | `string` | none | The value when the address does not have the parameter |

## Returns {#returns}

A `SearchParser<string>`, or a `SearchParser<string | undefined>` without a fallback.

## Example {#example}

<Example id="api-search-string" />

In the second row, the parameter is there and has nothing in it. That is a text too, the empty one, and the fallback is not used.

## In a route {#in-a-route}

The list follows the field, and the address follows both. Reload the page, or send the address to somebody, and the same list is there.

<Example id="api-search-string-field" />

`href('/plants', { q: text() || undefined })` leaves the parameter out when the field is empty. Without the `|| undefined`, the address would end in `?q=`.

## Caveats {#caveats}

- **The text is decoded.** `?q=dog+rose` gives `dog rose`.
- **It takes whatever stands there.** When only some words make sense, use `searchOneOf()`. For a date or a list of words, write a `SearchParser`.
- **Of two parameters with one name, it reads the first.** All of them are in `route.searchParams.getAll('q')`.
