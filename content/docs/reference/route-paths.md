---
title: RoutePaths
description: The type of every path the app has a route for. A list of links or a prop that holds a path is then checked like a call of navigate().
group: Types of thane
order: 350
since: 0.2.0
checked: 2026-12-27
errors: [THANE437]
related:
  - /docs/recipes/typed-routes
  - /docs/reference/navigate
  - /docs/reference/href
  - /docs/reference/define-routes
---

<Signature of="RoutePaths" />

`navigate('/chekout')` is an error, because the build knows the routes. A path that travels through a list, a prop or a variable loses that on the way, once it is typed as `string`. Type it as `RoutePaths` and the mistake is found where the path is written.

## What it takes {#what-it-takes}

With the routes `/`, `/swimming` and `/courts/:number`:

| Value | Fits |
| --- | --- |
| `'/swimming'` | Yes |
| `'/courts/3'` | Yes. A parameter is any text |
| `'/courts/3?day=saturday'`, `'/swimming#lanes'` | Yes. A query or a hash may follow |
| `'/swiming'` | No |
| a `string` | No. It might be anything |

The build writes this type from the call of `defineRoutes()`. So do `thane dev`, `thane check` and `thane types`, into the folder `.thane/types`.

## Example {#example}

<Example id="api-route-paths" />

Change one of the three paths in the list to something else, and the build names it.

## Caveats {#caveats}

- **Before the types are written, it is `string`.** In a new clone, run `thane types` once, or start `thane dev`.
- **A table that only running code knows has no types.** With `...makeRoutes()` inside `defineRoutes()`, any path passes.
- **It knows patterns and not records.** `/courts/99` fits, whether or not there is such a court.
- **Two apps in one project share it.** Both route tables count, so a path of either is accepted.

## Common mistakes {#common-mistakes}

An object literal with `to: '/pool'` in it is inferred as `{ to: string }`, and so is a list with its type written as `string`. The message names both ways out:

<Example id="api-route-paths-string" />

A link written into a template is checked without any type. When no route answers it, that is `THANE437`.
