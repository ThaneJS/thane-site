---
title: Prerendering and the first paint
description: How much sooner a page shows when the build has written it as HTML. The same app with and without prerendering, on a slow phone and a desktop.
layout: article
kind: benchmark
order: 50
keywords: [ssg, static site, first contentful paint, fcp]
related: [/docs/guide/prerendering, /docs/guide/rendering-modes]
---

An app that draws in the browser shows nothing until its script has arrived and run. [Prerendering](/docs/guide/prerendering) writes each page as HTML when the app is built, so the browser can paint it from the first response.

<Chart id="prerendering" />

On a slow phone the first content comes after {prerendering/phone.with} ms in place of {prerendering/phone.without} ms. On a desktop the difference is small: {prerendering/desktop.with} ms and {prerendering/desktop.without} ms.

## Method {#method}

One app of the repository is built twice, with and without `--prerender`, and served from the same machine. Chrome loads each 20 times and reports the first contentful paint, and the figure is the median. The phone profile slows the processor down four times and has the link of Lighthouse's phone test.

## Run it yourself {#reproduce}

```sh
git clone https://github.com/thanejs/thane
cd thane && bun install && bun run build
bun run bench:first-paint --app
```

## What it does not show {#caveats}

- It is the first content, and not the moment a button answers. The script still has to arrive before the page does anything.
- A page whose content depends on a request shows its loading state in the written HTML. The data comes as late as it did before.
- It is one app on one machine. The gain is larger where the script is larger.

## Raw data {#raw-data}

[As JSON](/data/prerendering.json) and [as CSV](/data/prerendering.csv).
