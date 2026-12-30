---
title: metaName
heading: metaName()
description: Declares a head field of your own that becomes a meta tag with a name, such as author or theme-color.
group: API of thane/router
order: 266
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/meta-property
  - /docs/reference/custom-meta-field
  - /docs/reference/define-routes
---

<Signature of="metaName" />

`RouteMeta` covers the title, the description and link previews. An author is not among its fields. This function declares one, once, in the options of `defineRoutes()`. Every route can then give it a value, and the types know it.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `name` | `string` | The `name` of the tag: `metaName('author')` makes `<meta name="author" content="…">` |

## Returns {#returns}

A `CustomMetaField<string>`, for `customMeta`. The key you give it there is the name of the field.

## Example {#example}

<Example id="api-meta-name" />

Each page has its author. On a page without one, the tag is taken out of the head.

## Usage {#usage}

### One value for the whole site {#site-wide}

A field in the `meta` of the site's options is the default of all routes. A verification code for a search engine is given once there, and a route can still have another value.

### From the data of a page {#from-data}

`setMeta()` takes your own fields too. Here the speaker of a talk is set by the page:

<Example id="api-app-route-meta" />

## Caveats {#caveats}

- **`null` and `undefined` write no tag.** An empty text writes one with an empty `content`.
- **Tags that start with `og:` are properties.** Those need `metaProperty()`.
- **One tag for one name.** For two with the same name, such as a `theme-color` for light and one for dark, write a function: see `CustomMetaField`.

## Common mistakes {#common-mistakes}

The value of a tag is text. A number is refused, and TypeScript may underline the title next to it as well:

<Example id="api-meta-name-number" />
