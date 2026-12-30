---
title: SearchParser
description: The type of a function that reads one parameter of the query. Write one for a date, a list, or anything the four helpers do not read.
group: Types of thane/router
order: 380
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/search-schema
  - /docs/reference/search-string
  - /docs/reference/search-one-of
  - /docs/recipes/filters-in-the-url
---

<Signature of="SearchParser" />

`?day=2027-05-01` is a text until something has read it as a day, and somebody will open `?day=someday`. A parser gets the raw text and answers with a value the page can use. `searchString()` and its three relatives return such functions.

## What it is {#what-it-is}

| Part | Type | What it is |
| --- | --- | --- |
| the parameter | `string \| undefined` | The value from the address, decoded. `undefined` when the parameter is missing, and `''` when it is empty |
| the result | `T` | What the page reads on `route.search` |

## Example {#example}

<Example id="api-search-parser" />

The first address has a day and a dog. Follow the second link: `someday` is no day, and the page opens on the first tour of the year.

## Caveats {#caveats}

- **Write the type of the result at the function.** The build reads the type of `route.search` from there. `const searchDay: SearchParser<string> = (raw) => …` works while the app runs, and the page sees `unknown`. In the example the function says `: string`, and `satisfies` checks the rest.
- **The same goes for a function that makes parsers.** Only the four helpers of `thane/router` are known to the build by their name.
- **Answer everything.** A parser that throws shows the `error` route. For an address that somebody typed wrong, a fallback is the kinder answer.
- **`href()` writes a value with `String()`.** A list becomes `dog,pushchair`, which the parser here splits again. For a value that has no such text, keep the raw text in the address and work it out in the page.
