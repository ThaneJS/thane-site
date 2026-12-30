---
title: LoadedPageContext
description: The context of a page that loads its data. It is a PageContext with the data beside the route, and null is already ruled out.
group: Types of thane
order: 344
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/define-page
  - /docs/reference/page-context
  - /docs/guide/loading-data
---

<Signature of="LoadedPageContext" />

A page with a `load` has three things to work with: the route, the element, and what was loaded. When its setup grows, this is the type for the function that takes a part of it over.

## Members {#members}

| Member | Type | What it is |
| --- | --- | --- |
| `data` | `NonNullable<Data>` | What `load` gave, or what its promise did |
| `route` | the route, typed by the pattern | The address that was opened, as in `PageContext` |
| `root` | `HTMLElement` | The element that holds the page |

The two type parameters are the page's pattern and the type that `load` resolves to. Give that type as it is, with its `null`: `LoadedPageContext<'/boats/:id', Boat | null>`. A load that gives `null` never reaches the setup, because the router shows the `notFound` route instead. So `data` is a `Boat`.

## Example {#example}

The price of a day depends on the boat and on the number of people. `hireOf()` makes that state, and the page is left with its template.

<Example id="api-loaded-page-context" />

`page.data.name` needs no `?.` and no check, since the setup does not run without a boat.

## Caveats {#caveats}

- **`data` is a value and not a signal.** It stays what it was when the page opened. State that changes starts from it, as `signal(data.seats)`, or through `linked()`.
- **The other boat is a new page.** Going from one to the next runs `load` and the setup again, so the form starts over.
