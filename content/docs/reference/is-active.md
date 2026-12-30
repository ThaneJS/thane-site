---
title: isActive
heading: isActive()
description: Says whether the current path belongs to a route, or to anything below it. For the link of a section that stays marked on its pages.
group: API of thane/router
order: 250
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/recipes/active-links
  - /docs/reference/mark-active-links
  - /docs/reference/current-path
  - /docs/guide/classes-and-styles
---

<Signature of="isActive" />

On `/work/harbour`, the link to "Work" should look active, although its own path is `/work`. Comparing texts gets that wrong at the edges: `/workshop` starts with `/work` too. `isActive()` compares parts of a path and takes the patterns of the route table.

## Parameters {#parameters}

| Pattern | True at |
| --- | --- |
| `'/'` | `/` alone |
| `'/work'` | `/work` and `/work/` |
| `'/work/:id'` | `/work/harbour`, whatever the value is |
| `'/work/*'` | `/work` and everything below it |

The patterns are typed from the routes. Any of them can have `/*` after it.

## Returns {#returns}

A `boolean`. It reads the current path like a signal, so a template or a computed that calls it follows each navigation.

## Example {#example}

<Example id="api-is-active" />

## Usage {#usage}

### A part of the frame for one section {#a-section}

It is a condition like any other, so a `when()` in the shell takes it. With `isActive('/work/*')`, a second row of links is there on the pages of that section and gone on the others.

### Links that match exactly {#exact}

For a row of tabs, each with one page, there is less to write. `markActiveLinks()` does all links of the document at once, and tells screen readers as well:

<Example id="api-mark-active-links" />

## Caveats {#caveats}

- **A class is for the eye.** Add `aria-current=${isActive('/work') ? 'page' : null}` to a link that leads to the page the user is on, so that a screen reader says it.
- **It follows the address,** which changes before the next page has arrived.
- **The query does not count.** `/work?year=2025` is `/work`.

## Common mistakes {#common-mistakes}

A pattern that no route has would be false for ever. It is a type error instead, with the list of what is possible:

<Example id="api-is-active-unknown" />
