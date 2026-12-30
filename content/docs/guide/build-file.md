---
title: The build file
heading: Pages and files that code makes
description: In src/build.ts an app says what else a build writes. Pages for routes with parameters, texts made from data, and files such as a feed or a list.
group: Pages
order: 217
status: built-in
since: 0.6.0
checked: 2026-12-30
errors: [THANE439]
keywords: [getStaticPaths, generateStaticParams, build script, static data, code generation, virtual files]
comingFrom:
  react: "`generateStaticParams()` in Next.js, for all routes in one file."
  vue: "`nitro.prerender.routes` in Nuxt, with the values of each route typed."
  svelte: "`entries()` in SvelteKit, and `+server.ts` files that are prerendered."
  solid: "`server.prerender.routes` in SolidStart."
  angular: "`getPrerenderParams` of a server route."
do:
  - "Name the file `src/build.ts`, beside `main.ts`, with one `defineBuild({ … })` as its default export."
  - "Read files with `filesIn()`: `thane dev` then runs the build file again when one changes."
  - "Await what takes time at the top of the file."
dont:
  - "Import `thane/build` into a page or a component. Those run in the browser."
  - "Fill `pages` for texts of the content folder. They have their pages already."
  - "Write into `dist/` yourself. Give the build the content, and it writes the file."
related: [/docs/guide/markdown, /docs/guide/prerendering, /docs/reference/define-build, /docs/reference/files-in, /docs/guide/building]
---

A build writes what your code says: the scripts, and a page for each route. Some of what a site needs is said nowhere in the code. Which products are there, so that `/products/:id` gets pages? What is in the price list that other programs read?

An app answers that in a file of its own, `src/build.ts`. The build runs it on your machine, in Bun, and writes what it gives back. Here a list of stations becomes one text each:

<Example id="build-file" />

## What it can give {#what-it-gives}

The default export is one call of [`defineBuild()`](/docs/reference/define-build), with up to three fields:

| Field | What the build does with it |
| --- | --- |
| `pages` | Writes a page for each set of values: `{ '/products/:id': [{ id: 7 }] }` is `/products/7` |
| `texts` | Treats each as a file of `content/`: a page, links, lists and copies like [any other text](/docs/guide/markdown) |
| `files` | Writes the content to the address: `{ '/prices.json': JSON.stringify(prices) }` |

The patterns are typed from your route table. A route that is not there, or a product without its `id`, is a type error at its line.

## Pages for a route with a parameter {#pages}

The build cannot know which products exist. Say it, and each of them gets a file with its head, and with its content when you [prerender](/docs/guide/prerendering):

```ts title="src/build.ts" unchecked="a build file, which runs where the app is built"
import { defineBuild } from 'thane/build';

const products = (await (await fetch('https://api.shop.example/products')).json()) as { id: number }[];

export default defineBuild({
  pages: { '/products/:id': products.map(({ id }) => ({ id })) },
  files: { '/products.json': JSON.stringify(products) },
});
```

The file is an ordinary module. It can import others, read files, ask a server, and wait for the answer. The files are written before the pages are prerendered, so a page may load `/products.json` while the build looks at it.

## Follow the files it reads {#files-in}

[`filesIn('data/*.json')`](/docs/reference/files-in) gives the files that match a pattern, each with its path and its text. `thane dev` watches them, and runs the build file again when one is changed, added or removed. A file that you read in another way is not watched.

A pattern that finds nothing is an error. Otherwise a slip of the pen would build a shop without products.

## Common mistakes {#common-mistakes}

The build file and the app look alike, and run in different places. A page that reads files would work on your machine and fail in the browser of a visitor:

<Example id="thane439" />

A type can be imported from anywhere: `import type { Product } from '../build/products.js'` leaves nothing in the app.

## Limits {#limits}

- **It runs at every build,** and in `thane dev` whenever something it was made from changes. A slow request belongs into a file that you refresh now and then.
- **`thane check` runs it for its texts only.** When it gives none, the check reads its types and starts nothing.
- **One writer for each file.** An address that a page, a script or your `public` folder has already is refused, and the message names both.
- **It knows nothing of visitors.** What depends on who asks needs a server.
