---
title: RouteMeta
description: The fields of the document's head that a route can set, from the title and the description to link previews and structured data.
group: Types of thane/router
order: 361
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/site-meta
  - /docs/reference/set-meta
  - /docs/recipes/structured-data
  - /docs/recipes/link-preview-images
---

<Signature of="RouteMeta" />

A title is wanted in three places: the tab, the preview in a chat, and the card of a social network. Each has a tag of its own. A route states the title once, and the tags are made from it. This is the type of a route's `meta`.

## Members {#members}

All of them are optional.

| Field | Type | What it sets |
| --- | --- | --- |
| `title` | `string` | The document's title, `og:title` and `twitter:title` |
| `description` | `string` | The description for search engines, `og:description` and `twitter:description` |
| `image` | `string` or `RouteImage` | `og:image` and `twitter:image`. An object adds the text for people who cannot see it, and the size |
| `canonical` | `string` or `false` | `<link rel="canonical">` and `og:url`. Without it, the `siteUrl` with the path. `false` writes none |
| `robots` | `string` | What crawlers may do: `'noindex, nofollow'` |
| `type` | `string` | `og:type`, which is `website` without it |
| `siteName` | `string` | `og:site_name` |
| `locale` | `string` | `og:locale`, such as `'en_GB'` |
| `twitter` | `{ card, site, creator }` | The kind of card and two handles. The card is `summary_large_image` when there is an image, and `summary` when there is none |
| `jsonLd` | an object, or a list of them | Structured data, as one `<script type="application/ld+json">` |

## Example {#example}

<Example id="api-route-meta" />

The fields of the first page stand in a constant. `satisfies RouteMeta` checks their names and their types there, before the route table does.

## A function of the route {#a-function}

For a route with a parameter, `meta` can be a function. It is given the route, with `params` and `search`, and returns the same fields:

<Example id="api-define-routes" />

## Caveats {#caveats}

- **Write `satisfies RouteMeta` and not `: RouteMeta`.** A constant declared with this type is refused as a route's `meta`, with a TS2322 about a missing index signature. The table also takes fields of your own, and this type does not say what those are.
- **An app with nothing but titles gets nothing but titles.** The other tags are written as soon as one more field is used, in a route or for the site.
- **Fields go over those of the site one by one.** The handles in `twitter` do as well.
- **The build reads values that are written down.** It puts the head of a path without parameters into its HTML file. What a function returns is set in the browser alone.
