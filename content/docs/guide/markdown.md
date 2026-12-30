---
title: Texts in Markdown
heading: Pages written in Markdown
description: Put a Markdown file into the content folder and it is a page. Links are checked, components can stand in the text, and agents get a copy they can read.
group: Pages
order: 215
status: built-in
since: 0.6.0
checked: 2026-12-30
errors: [THANE440, THANE441, THANE442, THANE443, THANE444]
keywords: [markdown, MDX, content collections, blog, documentation, front matter, llms.txt, RSS, CMS]
comingFrom:
  react: "MDX, or `getCollection()` in Astro. No plugin and no configuration."
  vue: "Nuxt Content: `loadArticle` is `queryCollection().path().first()`."
  svelte: "mdsvex, with a `+page.svelte` that imports the files by `import.meta.glob`."
  solid: "SolidStart with MDX. Here a component needs no import in the text."
  angular: "Analog's content files, or a Markdown library of your own choice."
do:
  - "Put texts into `content/`, beside `src/`. The place of a file is its address."
  - "Give the page `loadArticle` as its load, and show `data.body` in its template."
  - "Link to another text by its file, `[Signals](./signals.md#effects)`."
  - "Use a component by its exported name, `<SalesChart year={2026} />`."
  - "Set `siteUrl` in the site's `meta`: the feed and the sitemap need whole addresses."
dont:
  - "Install a Markdown parser or a highlighter. The build does both."
  - "Import a component in a text, or register it somewhere."
  - "Write an expression in braces. A prop in braces is JSON."
  - "Put a secret into a text. Every file of the site can be loaded by anyone."
related: [/docs/guide/build-file, /docs/guide/prerendering, /docs/guide/routing, /docs/reference/load-article, /docs/reference/list-articles]
---

Documentation, a blog, an about page and the terms of a shop are texts. Whoever writes them wants to open a file and type. In Thane that file is the page. Put it into the folder `content/`, and the build turns it into HTML and checks it like code. Crawlers and agents get the same words without running the app.

<Example id="markdown" />

The menu is made from the texts, and the buttons are a component that stands in one of them. Nothing was installed for it.

## Three steps {#steps}

**Write the text.** Its place in `content/` is its address:

| File | Address |
| --- | --- |
| `content/index.md` | `/` |
| `content/about.md` | `/about` |
| `content/recipes/rye.md` | `/recipes/rye` |
| `content/recipes/index.md` | `/recipes` |

**Give it a page.** [`loadArticle`](/docs/reference/load-article) is the page's load. It finds the text by the address, and `data.body` goes into the template like any other content.

**Give the page a route.** `/recipes/*` is the folder and everything below it, and `/*` is every address that no other route has. An address without a text shows the `notFound` page.

`thane dev` shows a changed text at once. A production build writes a page for each of them.

## The fields at the top {#fields}

What stands between the two lines `---` describes the text. Thane knows these fields, and only the title is needed. It can be the first heading as well:

| Field | What it does |
| --- | --- |
| `title` | The title of the page, and the name in every list |
| `description` | For search engines, link previews, `llms.txt` and the feed |
| `date` | The day it was published, as `2026-12-30`. A text with one is in the feed |
| `updated` | The day of the last change, for the sitemap |
| `image` | The preview image: a file beside the text, or an address |
| `order` | The place in a list. 1 comes first |
| `draft` | `true` keeps it out of a production build |
| `robots`, `canonical`, `author` | As in [the head of a page](/docs/guide/head-and-seo) |

Any other field is yours. The recipes above have `hours`, and `article.hours` is a number in the template, as the build has read it in the files. A text without it makes the type `number | undefined`, and the check then asks what to show there.

## What a text can hold {#syntax}

Everything that GitHub shows, tables and task lists included. On top of that:

| You write | You get |
| --- | --- |
| `[Rye](./rye.md)` | A link to that text. It works in an editor and on GitHub too |
| `![The crust](./crust.jpg)` | The image beside the text, with its size, so that nothing moves while it loads |
| `## Baking {#baking}` | A heading whose link stays when the words change |
| `> [!TIP]` in front of a quote | A note. `NOTE`, `IMPORTANT`, `WARNING` and `CAUTION` are the others |
| A block of code with `title="main.ts" {2,4-6}` | The same with a title, and with lines that stand out |
| `<!-- for the authors -->` | Nothing |

Code is coloured by the build. No script for it is in the page.

## Components in a text {#components}

A tag with a capital letter is a component of your app. It needs no import, and any exported one can be used:

```md
<Portions flour={500} loaves={2} />

<Hint kind="warning">

Salt slows the yeast **down**.

</Hint>
```

A value in quotes is a text, and a value in braces is JSON. What stands between two tags is Markdown, and reaches the component as `props.children`. The type check reads the props in the text as it does in code: a missing one is an error in the `.md` file, at its line. The script of a component is loaded on pages that have it, and on no others.

## Lists {#lists}

[`listArticles('/recipes')`](/docs/reference/list-articles) gives the texts of a folder without their bodies: for a menu, or for the front page of a blog. They come by `order`, then the newest first.

Every article has its `headings` too, with `id`, `text` and `level`, for a list of its contents beside the text.

## What readers without a browser get {#readers}

Search engines, feed readers and agents often run no script. A production build writes files for them:

| File | What is in it |
| --- | --- |
| The page's HTML | The head, and the text |
| `/recipes/rye.md` | The text as Markdown, at the address of the page with `.md`. The head of the page names it |
| `/llms.txt`, `/llms-full.txt` | The list of all texts, and all of them in one file |
| `/feed.xml` | RSS, of the texts with a `date` |
| `/sitemap.xml`, `/robots.txt` | Every page of the site, and where that list is |

The last two rows need `siteUrl` in the `meta` of your route table. With [`--prerender`](/docs/guide/prerendering), the copies also have what the components show: the table of a chart, or each panel of its tabs. A file of your own with one of these names takes the place of Thane's.

A page behind `canEnter`, or one that says `noindex`, is in none of them. That keeps it out of lists, and does not make it a secret.

## What the build checks {#checks}

A dead link in a text is found by a reader, months later. Here it fails the build:

<Example id="thane442" />

So do a wrong date, a text that no route shows, a block of code that never ends, and a component that is not there. The pages of [THANE440](/errors/thane440) to [THANE444](/errors/thane444) have one example each.

## Common mistakes {#common-mistakes}

HTML allows a value without quotes, and a text for Thane does not:

<Example id="thane443" />

The app has a route for one folder, and a text lies in another:

<Example id="thane441" />

## Limits {#limits}

- **A text runs no code.** There is no import and no expression in it. What has to be worked out belongs into a component, or into [the build file](/docs/guide/build-file).
- **There are no footnotes, and there is no search.** The search of this site is an example of one that is built on `src/build.ts`.
- **One language.** A site in two languages has two folders, and its routes know nothing of each other.
- **Texts belong to the build.** A comment or a post that a visitor writes is data from your server.
- **The playground reads no texts.** It compiles the code of an app alone, so the examples on this page have no button to open them there.
