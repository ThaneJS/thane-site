---
title: linkTag
heading: linkTag()
description: Declares a head field of your own that becomes a link tag, for a feed, the next page of a series or an icon.
group: API of thane/router
order: 270
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/head-tag
  - /docs/reference/meta-name
  - /docs/reference/define-routes
---

<Signature of="linkTag" />

A feed reader looks for `<link rel="alternate">` in the head, and a browser for the icon. What these tags have in common is a relation and an address. The relation is fixed for the whole app, and the address is what a route gives.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `rel` | `string` | The relation: `'alternate'`, `'next'`, `'icon'` |
| `attributes` | an object of strings | Optional. Whatever else the tag needs, such as `type`, `title` or `sizes` |

## Returns {#returns}

A `CustomMetaField<string>`, for `customMeta` in the options of `defineRoutes()`. Its value becomes the `href`.

## Example {#example}

<Example id="api-link-tag" />

The feed is the same on both pages, and is given for the whole site. Only the first chapter has a next one.

## Caveats {#caveats}

- **The canonical link has a field already.** `RouteMeta` has `canonical`, and with a `siteUrl` it is filled in without your help.
- **An address stays as you write it.** `siteUrl` is not put in front of it, as happens with `image` and `canonical`. Write the whole address where a crawler wants it.
- **One field makes one tag.** For a tag per language, write a function that returns a list, as the page of `HeadTag` shows.
- **It is for tags that change with the page.** A style sheet or an icon that every page has can stand in `index.html`.
