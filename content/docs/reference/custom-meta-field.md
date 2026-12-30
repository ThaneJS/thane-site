---
title: CustomMetaField
description: The type of a head field of your own. A function that takes the value a route gives and returns the tags it stands for.
group: Types of thane/router
order: 373
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/head-tag
  - /docs/reference/meta-name
  - /docs/reference/link-tag
  - /docs/reference/define-routes
---

<Signature of="CustomMetaField" />

`metaName()` makes one tag from one text. The colour of the browser's bar needs two tags, one for a light screen and one for a dark. A function of your own can do that, and this is its type.

## What it is {#what-it-is}

| Part | What it is |
| --- | --- |
| the parameter | The value that a route, the site or `setMeta()` gives the field. Its type is what they may give |
| the result | A `HeadTag`, a list of them, or `null` or `undefined` for none |

The function goes into `customMeta`, in the options of `defineRoutes()`, under the name that routes use for the field.

## Example {#example}

<Example id="api-custom-meta-field" />

Both tags are named `theme-color`, and `media` tells them apart. On the way to the next page they are changed in place.

## Caveats {#caveats}

- **Write the type at the parameter.** The types of `setMeta()` are read from there. A constant typed as `CustomMetaField<…>` with a bare parameter gives `unknown`. Hence the `satisfies` in the example, which checks the function and leaves its own types alone.
- **It is not called for `null` or `undefined`.** A route that leaves the field out has no such tag.
- **The browser runs it, and the build does not.** The HTML files of a build have the fields of `metaName()`, `metaProperty()` and `linkTag()`, and not those of a function.
- **A tag is known by its attributes,** all of them except `content`, `href` and its text. Of two tags that agree in those, the first one is written.
