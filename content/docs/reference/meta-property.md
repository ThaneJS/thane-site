---
title: metaProperty
heading: metaProperty()
description: Declares a head field of your own that becomes a meta tag with a property, as Open Graph and its relatives use.
group: API of thane/router
order: 268
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/meta-name
  - /docs/reference/route-meta
  - /docs/recipes/link-preview-images
---

<Signature of="metaProperty" />

Two kinds of `<meta>` tag look alike. A description has a `name`, and the tags of Open Graph have a `property`. Sites that read link previews look for the one they expect. For a field with a `property`, declare it with this function.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `property` | `string` | The `property` of the tag: `metaProperty('fb:app_id')` makes `<meta property="fb:app_id" content="…">` |

## Returns {#returns}

A `CustomMetaField<string>`, for `customMeta` in the options of `defineRoutes()`.

## Example {#example}

<Example id="api-meta-property" />

The id of the app is the same on every page, so it stands in the site's `meta`. The date belongs to an article, and the front page has none.

## Caveats {#caveats}

- **The common ones are there already.** From `title`, `description`, `image`, `type`, `siteName` and `locale` come the matching `og:` tags. A field of your own for `og:title` changes nothing, because each tag is written once and the built-in one comes first.
- **A value is text.** Write a date as the service wants to read it, `2026-11-03`, and a number as `String(count)`.
- **`null` and `undefined` write no tag.**
