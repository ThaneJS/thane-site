---
title: Browser support
description: The browsers a Thane app runs in, what decides that, and what your own code still has to watch for.
order: 70
checked: 2026-12-27
keywords: [Chrome, Firefox, Safari, Edge, polyfill, transpile, target, CSS nesting, old browsers]
related:
  - /docs/reference/renamed-apis
  - /docs/guide/styling
  - /docs/recipes/page-transitions
  - /docs/concepts/known-limitations
---

An app built with Thane runs in these browsers and in later versions of them:

| Chrome | Edge | Firefox | Safari |
| --- | --- | --- | --- |
| 120 | 120 | 117 | 17.2 |

Thane's own test suite runs its browser tests in the engines behind all four: Chromium, Firefox and WebKit.

## What sets the minimum {#what-sets-the-minimum}

Native CSS nesting does. A component's stylesheet may nest its rules, and the build leaves a nested rule as you wrote it for the browser to read. The versions in the table are the first that read it in full.

The code that Thane adds to a page asks for less. It uses `document.adoptedStyleSheets` and `CSSStyleSheet.replaceSync()` for scoped styles, `<template>` elements for markup, and `queueMicrotask()`.

## No code is rewritten for older browsers {#no-rewriting}

A build keeps the JavaScript you write. There is no `target` option, no polyfill is added, and no syntax is turned into an older form. If you use a method that Safari 17.2 lacks, the app fails there and nothing in the build tells you. Look up what you use, as you would for a page without a build.

The same holds for CSS: no vendor prefixes are added.

Some browsers below the minimum may show most of an app. Nothing is tested there, and a nested rule is the first thing to go missing.

## Features with a minimum of their own {#features}

| Feature | Needs | Without it |
| --- | --- | --- |
| [`viewTransition`](/docs/recipes/page-transitions) | Chrome or Edge 111, Safari 18, Firefox 144 | The next page is swapped in at once |
| [Trusted Types](/docs/recipes/content-security-policy) | A browser that enforces them | The header is ignored |

## On your own machine {#on-your-machine}

[Prerendering](/docs/guide/prerendering) opens your pages while it builds, and uses Chrome, Edge or Chromium for that. This is about the machine that builds the site. Visitors can use any browser of the table.

If you have to support older browsers, Thane is the wrong choice for that app. There is no setting that changes it.
