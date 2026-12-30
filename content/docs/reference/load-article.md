---
title: loadArticle
heading: loadArticle()
description: The load of a page that shows a Markdown text. It finds the text by the page's address and gives its title, its fields and its body.
group: API of thane/content
order: 260
since: 0.6.0
checked: 2026-12-30
errors: [THANE441]
related:
  - /docs/guide/markdown
  - /docs/reference/list-articles
  - /docs/reference/define-page
---

<Signature of="loadArticle" />

Give it to `definePage()` as the load, and the page shows the file of `content/` that lies at its address. For `/recipes/rye` that is `content/recipes/rye.md`.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `route` | the route of the page | Its pattern and its address. `definePage()` passes it, or your own load does |

## Returns {#returns}

A promise of the [`Article`](#article), or of `null` when no text has that address. A page whose load gives `null` shows the `notFound` route, so there is nothing to handle.

## Example {#example}

This page loads the text of its address, and a list for the menu beside it:

<Example id="markdown" />

## Usage {#usage}

### A page for one text {#one-text}

The pattern can be a plain path. With `definePage('/about', loadArticle, …)` the page shows `content/about.md`, and `data` has the fields of that file alone.

### A part of the page {#a-part}

`data` can be given to a component as a whole. Its prop has the type `Article`:

```ts unchecked="a component that is shown with a text of the content folder"
import { defineComponent, html, repeat } from 'thane';
import type { Article } from 'thane/content';

export const Contents = defineComponent<{ article: Article }>(
  ({ props }) => html`
    <nav aria-label="On this page">
      ${repeat(props.article.headings, (one) => html`<a href=${'#' + one.id}>${one.text}</a>`, { key: 'id' })}
    </nav>
  `,
);
```

## Article {#article}

| Field | Type | What it is |
| --- | --- | --- |
| `title` | `string` | From the front matter, or the first heading |
| `path` | a path of the app | The address of the page, for a link to it |
| `markdown` | `string \| undefined` | The address of the copy as Markdown. A page that not everyone may see has none |
| `body` | [`ArticleBody`](#article-body) | The text, for a template |
| `headings` | a list of [`ArticleHeading`](#article-heading) | The headings from `##` on |
| `description`, `date`, … | `string \| undefined` | The [fields](/docs/guide/markdown#fields) that Thane knows |
| Your own fields | from the files | A field that each text of the route has is always there. One that some lack may be `undefined` |

### ArticleBody {#article-body}

It is a [`Fragment`](/docs/reference/fragment), so `${data.body}` stands in a template like any other. The components of the text are in it, and run.

### ArticleHeading {#article-heading}

`{ id, text, level }`, where `level` is 2 for `##` and 3 for `###`.

## Caveats {#caveats}

- **The head of the page is the article's.** Its title, description, image and dates go over what the route table says. `setMeta()` in the setup goes over both.
- **Each text is a small file of its own,** which is fetched when someone goes to the page. With [prerendering](/docs/guide/prerendering) the first page needs none.
- **One pattern for each page.** The type of `data` follows from the pattern, so a load of your own passes the route on: `loadArticle(route)`.

## Common mistakes {#common-mistakes}

A text outside of the folders that the routes show has no page, and the build says so:

<Example id="thane441" />
