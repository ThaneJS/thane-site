---
title: setMeta
heading: setMeta()
description: Sets the title and the other head fields of the page on the screen, from data that the route table could not know.
group: API of thane/router
order: 262
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/guide/head-and-seo
  - /docs/reference/route-meta
  - /docs/reference/app-route-meta
  - /docs/recipes/link-preview-images
---

<Signature of="setMeta" />

The route table can give `/recipes/:id` the title "A recipe". That this one is about parkin is known when the recipe has been loaded. The page has the data in its setup, and sets the fields there.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `meta` | `AppRouteMeta` | Any of the fields of `RouteMeta`, and those the app declared in `customMeta` |

## Returns {#returns}

Nothing. The head has changed when it returns.

## Example {#example}

<Example id="api-set-meta" />

The panel under the page shows the tags of its head. The title goes through the site's `titleTemplate`, like one from the route table.

## Usage {#usage}

### A title that follows a signal {#a-signal}

A number of unread letters in the tab has to change while the page is there. Read the signal in an `effect()`, and call `setMeta()` in it:

<Example id="api-set-meta-signal" />

### The picture of a link preview {#image}

<Example id="api-route-image" />

### Fields that several pages share {#shared}

When two pages are about the same thing, one function makes the fields of both. `AppRouteMeta` is what it returns.

<Example id="api-app-route-meta" />

## Caveats {#caveats}

- **It adds to what is there.** Fields you leave out keep the value of the route table, or of an earlier call. A second call changes only what it names.
- **It ends with the page.** The next route starts from its own `meta` again.
- **A call in the setup runs once.** `setMeta({ title: draft() })` takes the first value and stays with it. The build does not report this one, so put it in an `effect()` when the signal changes.
- **Crawlers that run no JavaScript do not see it.** The build writes a head into the HTML of each path without a parameter. What it writes comes from the route table.

## Common mistakes {#common-mistakes}

<Example id="api-set-meta-unknown-field" />

A field of your own, such as `author`, is unknown in the same way until `customMeta` declares it. See `metaName()`.
