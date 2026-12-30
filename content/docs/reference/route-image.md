---
title: RouteImage
description: The picture of a link preview with its details, for the image field of a route's head. Its text, its size and its type.
group: Types of thane/router
order: 367
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/recipes/link-preview-images
  - /docs/reference/route-meta
  - /docs/reference/site-meta
  - /docs/reference/set-meta
---

<Signature of="RouteImage" />

`image: '/photos/chowder.jpg'` is enough for a picture to show. With its size, a service can leave room for it before it is fetched. With a text, it says something to people who cannot see it. That is what the object is for.

## Members {#members}

| Field | Type | Tag |
| --- | --- | --- |
| `url` | `string`, required | `og:image` and `twitter:image` |
| `alt` | `string` | `og:image:alt` and `twitter:image:alt` |
| `width`, `height` | `number` | `og:image:width` and `og:image:height`, in pixels |
| `type` | `string` | `og:image:type`, such as `image/jpeg` |

## Example {#example}

A function makes the picture of a dish from the dish. The page gives it to `setMeta()`.

<Example id="api-route-image" />

`url` starts with `/`, and the tag has the whole address, because the site has a `siteUrl`.

## Caveats {#caveats}

- **A crawler that runs no JavaScript sees the route table alone.** For previews of a path without a parameter, write `image` in the route's `meta`, where the build finds it.
- **The file has to exist.** The build does not look for it. Put it into the `public` folder and give its path from there.
- **There is one picture for a page.** Each tag is written once, so a field of your own cannot add a second `og:image`.
