---
title: href
heading: href()
description: Fills in a route's pattern and gives the path for a link. Values are encoded, and search values go into the query.
group: API of thane/router
order: 242
since: 0.3.0
checked: 2026-12-27
errors: [THANE437]
related:
  - /docs/reference/navigate
  - /docs/reference/search-schema
  - /docs/recipes/typed-routes
  - /docs/recipes/filters-in-the-url
---

<Signature of="href" />

Some record labels have a slash in their name, such as `Half/Moon`. In a path that is glued together, the slash becomes a part of the address, and another page opens. This function takes the pattern and the values apart from each other, and encodes each value where it goes.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `pattern` | a route that has parameters, a `search` schema, or both | The route's key, as the table has it |
| `params` | an object | A `string` or a `number` for each parameter, all of them required. The route's search values may stand beside them, each optional |

## Returns {#returns}

The path, as `RoutePaths`: for an `href` attribute, or to keep. `href('/labels/:name', { name: 'Half/Moon' })` is `/labels/Half%2FMoon`.

## Example {#example}

<Example id="api-href" />

The page of the label reads the name back from `route.params`, decoded.

## Usage {#usage}

### A link that changes one filter {#one-filter}

Give the values that stay along with the one that changes. A value that was left out is not in the address, and the schema's fallback counts again.

<Example id="api-search-schema" />

### The address of what is on the screen {#keep-the-address}

It is a plain string, so it goes wherever one is wanted. Here the address follows a field without a navigation:

<Example id="api-search-string-field" />

## How a search value is written {#search-values}

| Value | In the address |
| --- | --- |
| `sort: 'year'` | `?sort=year` |
| `page: 2` | `?page=2` |
| `electric: true` | `?electric=` |
| `electric: false`, `q: undefined` | nothing |
| `q: 'dog rose'` | `?q=dog+rose` |
| `with: ['dog', 'pushchair']` | `?with=dog%2Cpushchair` |

## Caveats {#caveats}

- **A route without either needs no call.** `/about` is a path already, and `href('/about', {})` is a type error.
- **Three values are refused while the app runs.** An empty text, `.` and `..` cannot be a part of a path, so `href()` throws. Check a value that a user typed before you make a link of it.
- **It makes the path and goes nowhere.** To open it, use `navigate()`, which takes the same two arguments.

## Common mistakes {#common-mistakes}

<Example id="api-href-missing-value" />

A path without a pattern is checked in another way: `<a href="/seasons">` is compared with the routes by the build, and reported as `THANE437` when none has it.
