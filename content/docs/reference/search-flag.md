---
title: searchFlag
heading: searchFlag()
description: Reads a yes or no from the query of an address. It is true when the parameter is there, as in ?sale.
group: API of thane/router
order: 284
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/search-schema
  - /docs/reference/href
  - /docs/reference/search-one-of
  - /docs/recipes/filters-in-the-url
---

<Signature of="searchFlag" />

A filter that is on or off needs no value in the address: `/lamps?inStock` says it. Addresses that people write by hand, or that came from another system, say `?inStock=1` or `?inStock=false`. A flag reads all of them.

## Parameters {#parameters}

None. A parameter that is missing is a `false`, so there is no fallback to give.

## Returns {#returns}

A `SearchParser<boolean>`.

## Example {#example}

<Example id="api-search-flag" />

Missing, `0` and `false` are off. Any other value is on, `no` included.

## In a route {#in-a-route}

"Electric only" is a link that turns the flag over. `href()` writes a flag that is on as `electric=`, and leaves out one that is off.

<Example id="api-search-schema" />

## Caveats {#caveats}

- **It cannot tell "off" from "not said".** Where a filter is on until somebody turns it off, name it after the other choice, as in `?includeSold`. Or use `searchOneOf()` with two words.
- **`False` with a capital letter is on.** The two words that mean off are compared as they are written.
