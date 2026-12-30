---
title: SiteMeta
description: The head of the whole site. Its address, the template for titles, and a default for each field of a route.
group: Types of thane/router
order: 364
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/route-meta
  - /docs/reference/define-routes
  - /docs/recipes/link-preview-images
---

<Signature of="SiteMeta" />

"Courses | The printworks", "Not found | The printworks": what every page repeats belongs to the site. This is the type of `meta` in the options of `defineRoutes()`, the second argument.

## Members {#members}

Every field of `RouteMeta`, as the default for routes that do not have it, and three more:

| Field | Type | Default | What it does |
| --- | --- | --- | --- |
| `siteUrl` | `string` | none | The address of the site, `https://printworks.example`. Canonical links and images that start with `/` are completed with it |
| `titleTemplate` | `string` or `(title: string) => string` | none | Where the title of a route goes: `'%s \| The printworks'` |
| `trailingSlash` | `boolean` | `false` | Whether canonical links end in a slash |

## Example {#example}

<Example id="api-site-meta" />

The first page has no title of its own and shows the site's as it is, without the template. The canonical link is made of `siteUrl` and the path.

## Caveats {#caveats}

- **Without a `siteUrl` there is no canonical link,** and an image that starts with `/` stays that way. Services that show link previews want the whole address.
- **`trailingSlash` should say what your host does.** Many hosts send `/about` on to `/about/`, and the canonical link should be the one that answers.
- **A default counts for every page.** Set `robots: 'noindex'` on the routes it is for, such as `notFound`.
