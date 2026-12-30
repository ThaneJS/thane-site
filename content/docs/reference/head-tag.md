---
title: HeadTag
description: One tag of the document's head, written as an object. A function in customMeta returns one of these, or a list.
group: Types of thane/router
order: 376
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/custom-meta-field
  - /docs/reference/link-tag
  - /docs/guide/head-and-seo
  - /docs/recipes/internationalisation
---

<Signature of="HeadTag" />

A head field of your own describes its tags and does not write HTML. The object has one key, which is the kind of tag, and in it the attributes.

## The three kinds {#kinds}

| Value | Becomes |
| --- | --- |
| `{ meta: { name: 'author', content: 'Ines' } }` | `<meta name="author" content="Ines">` |
| `{ link: { rel: 'next', href: '/two' } }` | `<link rel="next" href="/two">` |
| `{ script: { type: 'application/ld+json', text: '{}' } }` | `<script type="application/ld+json">{}</script>` |

Every attribute is a `string`. `text` belongs to a script and is what stands inside it.

## Example {#example}

A page that can be read in three languages has three links in its head. The route gives the addresses, and the function makes a tag of each.

<Example id="api-head-tag" />

The second page has no translation. When you open it, the links go.

## Caveats {#caveats}

- **Addresses are taken as they are.** `siteUrl` is not put in front of them. Search engines want the whole address in an `hreflang` link, so write it out when yours go live.
- **For structured data there is a field already,** `jsonLd` in `RouteMeta`.
- **It cannot write any other tag.** A `<style>` or a `<base>` belongs in `index.html`.
