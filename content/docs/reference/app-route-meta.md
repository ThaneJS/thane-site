---
title: AppRouteMeta
description: The head fields that setMeta() takes in this app. The built-in ones, and those that customMeta declares.
group: Types of thane/router
order: 370
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/set-meta
  - /docs/reference/route-meta
  - /docs/reference/custom-meta-field
  - /docs/guide/head-and-seo
---

<Signature of="AppRouteMeta" />

`RouteMeta` is the same in every app. This one is not: once `customMeta` declares a `speaker`, it has a `speaker`. The build reads that from the route table and adds the field to the type.

## Members {#members}

Those of `RouteMeta`, and one for each key of `customMeta`. A field made by `metaName()`, `metaProperty()` or `linkTag()` is a `string`. One made by a function of yours has the type of its parameter.

## Example {#example}

Two pages are about the same talk. `headOf()` makes the fields for both, and its result type is what allows `speaker` in it.

<Example id="api-app-route-meta" />

## Caveats {#caveats}

- **It is up to date after a build.** `thane dev`, `thane check` and `thane types` write the types of the route table. A field you added a second ago is unknown to the editor until one of them has run.
- **A function for a field needs a written parameter type.** Without one, or with a type that the generated file cannot name, the field is `unknown` here. Any value then passes.
- **In a project with two route tables,** the fields of both are in it.
