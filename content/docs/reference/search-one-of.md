---
title: searchOneOf
heading: searchOneOf()
description: Reads one of a list of words from the query of an address, such as ?sort=price. Any other word gives the fallback.
group: API of thane/router
order: 286
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/search-schema
  - /docs/reference/search-string
  - /docs/recipes/filters-in-the-url
  - /docs/recipes/typed-routes
---

<Signature of="searchOneOf" />

Somebody opens `/bikes?sort=colour`, and the page can sort by price and by year. This parser lets through the words on its list and nothing else. The page gets the type `'price' | 'year'`, so a `switch` over it is complete.

## Parameters {#parameters}

| Parameter | Type | Default | What it is |
| --- | --- | --- | --- |
| `values` | a list of strings | | The words that count. Write the list in the call, and the type is made of its words |
| `fallback` | one of `values` | none | The value when the parameter is missing or is another word |

## Returns {#returns}

A `SearchParser` of the words, or of the words and `undefined` when there is no fallback.

## Example {#example}

<Example id="api-search-one-of" />

Type `name`, `length`, and then a word that is not on the list.

## In a route {#in-a-route}

<Example id="api-search-schema" />

A link takes the words as well. `href('/bikes', { sort: 'colour' })` is a type error, so a wrong word can only come from outside.

## Caveats {#caveats}

- **Capital letters count.** `?sort=Price` is not `price`, and gives the fallback.
- **It reads one word.** For several at once, as in `?with=dog,pushchair`, write a `SearchParser`.
- **Without a fallback it may be `undefined`,** which is a way to tell that nobody has chosen yet.

## Common mistakes {#common-mistakes}

<Example id="api-search-one-of-fallback" />
