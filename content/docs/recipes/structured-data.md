---
title: Add structured data
heading: Structured data in Thane
description: Tell search engines that a page is an event, a recipe or a shop. The jsonLd field of a route writes the script tag and keeps it up to date.
group: Head and SEO
order: 910
status: built-in
since: 0.3.0
checked: 2026-12-30
keywords: [JSON-LD, schema.org, rich results, rich snippets, microdata]
comingFrom:
  react: "A `<script type=\"application/ld+json\">` with `dangerouslySetInnerHTML`."
  vue: "`useSchemaOrg()` of Unhead, or a script in `useHead()`."
  svelte: "A script tag with `{@html}` in `<svelte:head>`."
  solid: "A script tag with `innerHTML` in the head."
  angular: "A script element that a service adds through `DOCUMENT`."
related: [/docs/guide/head-and-seo, /docs/recipes/link-preview-images, /docs/recipes/server-rendering, /docs/guide/prerendering]
---

A reader sees that a tasting is on a Saturday and costs 150 rand. A search engine sees a paragraph. Structured data says the same once more, in the vocabulary of [schema.org](https://schema.org/Event), and the engine may show the date and the price right in its results.

<Example id="structured-data" />

## How it works {#how-it-works}

`jsonLd` is a field of the head like `title`. It takes an object, or a list of several, and the router writes it into a `<script type="application/ld+json">`. The browser does not run that. When you go to another page the old one is replaced, so there is never a shop's data on the page of a tasting.

The shop is described in the route table, since its opening hours do not depend on anything. The tasting is described by `setMeta()` in the page's setup, from the same `data` as the text. Date and price are written down in one place, and what the search engine reads cannot differ from what people see.

The example shows the tag as it stands in the head. Your page has no need for that part.

## Variations {#variations}

### Several things on one page {#several-things}

`jsonLd: [event, breadcrumbs]` writes both. The way through the site is a `BreadcrumbList`, and an article has an `Article` with its author and date.

### In the HTML itself {#in-the-html}

For a route without parameters, a production build writes the data into the page's file, as long as it can read the object from the source. A page whose data is loaded gets it in the browser, or from a build with [`--prerender`](/docs/guide/prerendering) if that data is a file of the site. Search engines that run scripts find it there, somewhat later. Others may not.

## Pitfalls {#pitfalls}

**Data about things that are not on the page.** Search engines have rules against that, and leave a site out of the rich results for it. Describe what a visitor finds there as well.

**The type of a date.** `startDate` wants the time with its zone, `2027-05-08T18:00+02:00`. Without one, somebody in another country gets the wrong hour.

**A mistake makes no noise.** A misspelled property is ignored, by the engines and by TypeScript, for which `jsonLd` is any object. Test a page with the [schema.org validator](https://validator.schema.org/), and with the test in the webmaster tools of the search engine you care about.

**Expecting a result.** The data makes a richer entry possible. Whether it is shown is decided by the search engine.
