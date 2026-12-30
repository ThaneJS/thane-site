---
title: listArticles
heading: listArticles()
description: The Markdown texts of a folder, without their bodies. For a menu, the front page of a blog, or a list of what is new.
group: API of thane/content
order: 262
since: 0.6.0
checked: 2026-12-30
related:
  - /docs/guide/markdown
  - /docs/reference/load-article
  - /docs/reference/repeat
---

<Signature of="listArticles" />

A list needs titles and addresses, and not all the words of the texts behind them. This gives what the front matter of each text says, for one folder and the folders below it.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `folder` | [`ContentFolder`](#content-folder) | The address of the folder: `/recipes`, or `/` for every text |

## Returns {#returns}

A promise of a list of [`ArticleInfo`](#article-info), in this order:

1. By `order`, where 1 comes first. Texts without one follow.
2. By `date`, the newest first.
3. By address, where `page-2` comes before `page-10`.

The text of the folder itself, `content/recipes/index.md`, is not among them.

## Example {#example}

The stations below are texts that the build made from a list. The front page asks for them by their folder:

<Example id="build-file" />

## Usage {#usage}

### In a page or in a component {#where}

As the load of a page it is there before the page shows. In a component, such as a sidebar, put it into an async computed: `computed(async () => listArticles('/docs'))`. [Loading data](/docs/guide/loading-data) has how to show what is on its way.

### The newest three {#newest}

It is an array, so `(await listArticles('/blog')).slice(0, 3)` in the load is enough.

## ArticleInfo {#article-info}

An [`Article`](/docs/reference/load-article#article) without `body` and `headings`. Your own fields are typed from the texts of the folder.

## ContentFolder {#content-folder}

The folders of `content/` as addresses, `'/' | '/recipes'`. The build writes this type, so a folder that is not there is a type error.

## Caveats {#caveats}

- **Drafts** are in the list under `thane dev`, and not in production.
- **A page behind `canEnter`** or with `noindex` is in no list. Link to it by hand where it belongs.
- **It is one request for each folder.** The answer is a file of the build, so a host can cache it.
