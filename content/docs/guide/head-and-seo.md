---
title: Page heads and SEO
heading: Titles, descriptions and what search engines read
description: Give each route a title, a description, a preview image and a canonical link. The build writes them into the HTML that search engines read.
group: Pages
order: 190
status: built-in
since: 0.3.0
checked: 2026-12-30
keywords: [meta tags, Open Graph, og:image, canonical, document.title, react-helmet, useHead]
comingFrom:
  react: "`<title>` and `<meta>` rendered in a component, React Helmet, or `metadata` in Next.js."
  vue: "`useHead()` from Unhead, or `meta` with a guard that sets the title."
  svelte: "`<svelte:head>` in each page."
  solid: "`<Title>` and `<Meta>` from Solid Meta."
  angular: "The `title` of a route, and the services `Title` and `Meta`."
do:
  - "Put the site's name, address and defaults into the site's `meta`, once."
  - "Give each route a `title` and a `description` of its own."
  - "Set `siteUrl`, so that canonical links and image addresses are complete."
  - "Call `setMeta()` in the setup of a page whose title comes from its data."
dont:
  - "Write `<title>` or `<meta>` into a component's template."
  - "Set `document.title` in `onMount`. The router's head would not know about it."
  - "Write the `og:` and `twitter:` tags yourself. They follow from the title, the description and the image."
  - "Compute a title in a `meta` function when a plain text would do."
related: [/docs/guide/prerendering, /docs/recipes/structured-data, /docs/recipes/link-preview-images, /docs/guide/routing, /docs/reference/set-meta]
---

Before anyone opens a page they have seen its head: the title in a tab, the two lines of a search result, the card in a chat. In Thane you state those facts next to the route. The tags are made from them.

<Example id="head-and-seo" />

Go to the coast path and read the list below the page. The route gives a title, a description and an image, and nine lines follow from that. The tags for Twitter's cards are written too, and left out of the list.

## Say each fact once {#fields}

The second argument of `defineRoutes()` holds what is true for the whole site. A route's own `meta` goes over it, field by field:

| Field | What it writes |
| --- | --- |
| `title` | The title of the document, `og:title` and `twitter:title` |
| `description` | The description, `og:description` and `twitter:description` |
| `image` | `og:image` and `twitter:image`, with the alternative text when you give `{ url, alt }` |
| `canonical` | The canonical link and `og:url` |
| `robots` | The robots tag, such as `noindex` |
| `type`, `siteName`, `locale` | `og:type`, `og:site_name` and `og:locale` |
| `twitter` | The kind of card, and the accounts |
| `jsonLd` | One script with [structured data](/docs/recipes/structured-data) |

`titleTemplate` puts the site's name around each title, so a route says `The coast path` and the tab `The coast path | Slow Walks`. A route without a title shows the site's title as it is.

At each navigation the tags are updated in place, and those that the next page does not have are removed. A tag that stands in `index.html` already is taken over, so there are never two. An app that sets nothing but the titles of its routes does not carry the code for this.

## The canonical link {#canonical}

One page can often be reached at several addresses: with a slash at the end, with tracking values after a `?`, on two hosts. The canonical link tells a search engine which of them counts.

With `siteUrl` set, every route has one. It is `siteUrl` and the path, without the query and without a slash at the end. Set `trailingSlash: true` in the site's `meta` when your host answers with one. For a page that repeats another, give `canonical` the address of the original. With `canonical: false` there is no link at all.

`siteUrl` does a second job. A preview image needs a complete address, so `/coast.jpg` is written as `https://walks.example/coast.jpg`.

## A title that comes from the data {#from-data}

The title of a recipe is known when the recipe is loaded. A page's setup has the data by then, and `setMeta()` puts its fields over the route's:

<Example id="head-and-seo-from-data" />

It holds until the next navigation. For a title that follows a signal, such as a count of unread messages, call it in an effect: `effect(() => setMeta({ title: inbox() }))`.

A route can compute its fields from the address too, with `meta: (route) => ({ title: … })`. That suits a title such as `Order 2031`, where no data is needed.

## What a crawler gets {#crawlers}

Search engines run scripts, sooner or later. Most of the programs that fetch a link for a chat or a social network do not: they read the HTML and leave. For them a tag has to be in the file.

A production build therefore writes a file for each route without parameters, such as `coast/index.html`, with its head in place. Pages with a parameter get one too when [the build file](/docs/guide/build-file#pages) names them. The body is still empty then. [Prerendering](/docs/guide/prerendering) fills that in as well.

The build reads the fields from your source without running it. Texts, objects and the `const` they are held in are fine. A `meta` function is left for the browser, and `thane build --prod --verbose` lists what was. With `--prerender` the head is read from the page itself, so what `setMeta()` or a `meta` function gives is in the file.

## The list of pages {#sitemap}

With a `siteUrl`, a production build writes `sitemap.xml`, which lists every page it wrote, and a `robots.txt` that names it. Left out are pages that say `noindex`, pages whose canonical link is another page's, and routes with `canEnter` or `redirectTo`. A file of your own with one of these names, in `public` or from the build file, is used in its place.

## Tags of your own {#own-tags}

For a tag that is not in the table, declare a field once in `customMeta`. Every route can then use it like the others. Three helpers cover the usual forms: `metaName()`, `metaProperty()` and `linkTag()`.

## Common mistakes {#common-mistakes}

A field that nobody declared is not dropped in silence. The build refuses it, with a message that is less clear than most: the type `never` means that the head has no such field.

<Example id="head-and-seo-own-tag" />

## Limits {#limits}

- **Pages with parameters need to be named.** Without a line in [the build file](/docs/guide/build-file#pages), `/recipes/leek-tart` gets its title in the browser. A program that runs no scripts reads whatever file your host sends for that address.
- **That file is often the wrong one.** Both `index.html` and the `200.html` of a prerendered build carry the head of `/`, with its canonical link. Pages that change faster than you build need a server that sends their HTML.
- **`document.title` is the router's.** Anything that you set by hand is replaced at the next navigation.
- **One head for each page.** Components inside a page can call `setMeta()`, and the last call wins for each field.
