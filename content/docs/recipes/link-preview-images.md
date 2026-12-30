---
title: Set link preview images
heading: Link preview images in Thane
description: The picture, title and text that a chat or a social network shows for a link, set per route, and what to do for pages with a parameter.
group: Head and SEO
order: 900
status: built-in
since: 0.3.0
checked: 2026-12-30
keywords: [og:image, open graph, twitter card, social preview, meta tags, sharing]
comingFrom:
  react: "`<meta property=\"og:image\">` in a component in React 19, or `generateMetadata` in Next.js."
  vue: "`useHead()` of Unhead, or `useSeoMeta()` in Nuxt."
  svelte: "`<svelte:head>` with the `<meta>` tags."
  solid: "`<Meta>` of `@solidjs/meta`."
  angular: "`Meta.updateTag({ property: 'og:image', … })`."
related: [/docs/guide/head-and-seo, /docs/recipes/structured-data, /docs/recipes/server-rendering, /docs/guide/prerendering]
---

Paste a link into a chat, and a card appears with a picture and two lines of text. They come from tags in the head of the page. Go to one of the teas and see how they change:

<Example id="link-preview-images" />

## How it works {#how-it-works}

**The site has a default.** The second argument of `defineRoutes()` has a `meta` for all routes: a picture of the shop, a description and the template of the title. A page that says nothing gets those.

**A page says what is different.** `setMeta()` in the setup of `TeaPage` has the data already, so the title and the picture are those of the tea. The fields hold until the next page.

**One field, several tags.** `image` writes `og:image` with its text and size, `twitter:image`, and a `twitter:card` for a large picture. `title` and `description` do the same for theirs. You state each fact once.

**`siteUrl` completes the address.** The programs that read these tags want a full address for the picture, with `https://` and the host. A path that starts with `/` gets `siteUrl` in front.

## What the card reader sees {#what-the-card-reader-sees}

Most of these programs read the HTML and run no script. So it depends on what the build knew:

| Page | In its HTML |
| --- | --- |
| A route without a parameter, such as `/about` | Its own title, text and picture. `thane build --prod` writes a file for each |
| `/teas/assam`, when [`src/build.ts`](/docs/guide/build-file#pages) names it | Its own, from a build with `--prerender`. Without it, what the route table says |
| `/teas/assam`, when nothing names it | Those of the page your host sends for unknown addresses, usually the home page |

For the last kind the browser sets the tags too late. If your build cannot know such pages, a [server that fills in the head](/docs/recipes/server-rendering#fill-in-the-head) is the way.

## Variations {#variations}

### A route without data {#without-data}

`meta: { title: 'About', image: '/previews/about.png' }` in the route table is all it takes. The build reads it from the source and writes it into `about/index.html`.

### Pictures from a script {#made-by-a-script}

A script can draw a picture for every product before the build. It needs one HTML template and Playwright, which takes a screenshot of 1200 by 630 pixels for each. Write the files to the public folder.

## Pitfalls {#pitfalls}

- **No `siteUrl`.** `og:image` is then a path, and most readers ignore it. The card has no picture, and nothing tells you why.
- **The old picture stays.** Chats and networks keep what they have fetched, some for weeks. Give a changed picture another name.
- **The build leaves a field out.** It reads texts, objects and constants, and runs none of your code. A `meta` function is for the browser. `--verbose` lists what was left.
- **Text at the edge.** Every network crops as it likes. Keep words and faces in the middle.

## Accessibility {#accessibility}

Give the picture an `alt`. It becomes `og:image:alt`, and is read to people in whose chat the card appears. Say what is in the picture, and do not repeat the title.
