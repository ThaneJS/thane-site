---
title: Render HTML from a string
heading: Render trusted HTML safely in Thane
description: Thane has no binding for raw HTML. Clean the markup with a list of what is allowed, and put the result into an element that a ref names.
group: Templates
order: 300
status: pattern
since: 0.3.0
checked: 2026-12-30
keywords: [innerHTML, dangerouslySetInnerHTML, v-html, "@html", sanitise, sanitize, DOMPurify, XSS, Markdown, CMS, rich text]
comingFrom:
  react: "`dangerouslySetInnerHTML={{ __html }}`, after a sanitiser."
  vue: "`v-html`, after a sanitiser."
  svelte: "`{@html markup}`, after a sanitiser."
  solid: "The `innerHTML` attribute, after a sanitiser."
  angular: "`[innerHTML]`, which cleans the markup itself, and `DomSanitizer.bypassSecurityTrustHtml()`, which does not."
errors: [THANE006]
related: [/docs/concepts/security-model, /docs/guide/element-refs, /docs/guide/templates, /docs/recipes/content-security-policy]
---

An editor or a content system hands you markup as text. Some of it should become headings and links, and none of it should be able to run a script.

<Example id="render-trusted-html" />

The text on top has a click handler, a `javascript:` link, an image with an `onerror` and a script. Type more of them. What comes out below holds elements from a list of eleven, and no attribute but the address of a link.

## How it works {#how-it-works}

### Read it without running it {#parse}

`DOMParser` makes a document out of the text that is not on the page. The browser builds its elements, and does not run its scripts or load its images.

### Build new elements from a list {#allow-list}

`sanitise()` walks that document and makes a new element for each tag that is on the list. An unknown tag goes and its text stays, while a script or a style goes with everything in it. No attribute is copied, so a handler has no way through. A link gets its address only when it starts with `https:`, `http:` or `mailto:`.

A list of what is allowed fails on the safe side. An attribute that browsers add next year is not on it. A list of what is forbidden would have to know it.

### Put the result in the page {#ref-and-effect}

A [ref](/docs/guide/element-refs) names an empty `<div>`. `replaceChildren()` puts the new elements into it, in an effect that `onMount` starts, so the box follows `props.markup`. The scoped styles of the component reach what is inside, as they reach any element in it.

## Why there is no binding for it {#why}

`${value}` between two tags is text, always, and an attribute is a value and never markup. No string of an app is read as HTML by Thane's runtime. The usual names for a way around that are refused by the build:

<Example id="render-trusted-html-inner-html" />

So in a review there is one word to look for. Markup from a string enters the page where your own code calls `replaceChildren()`, `innerHTML` or `setHTML()`, and nowhere else. [The security model](/docs/concepts/security-model) has the rest of the promise.

## Variations {#variations}

### Markup you wrote yourself {#own-markup}

An icon, a logo or a paragraph of terms is known when the app is built. Make it a template: `` export const Leaf = html`<svg>…</svg>` `` in one module is `${Leaf}` in another. It needs no sanitiser, and the build checks it.

### The browser's own sanitiser {#set-html}

`element.setHTML(markup)` parses, cleans and inserts in one call. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML) lists it with limited availability (read on 26 December 2026), so test for it: `if ('setHTML' in box.el)`. Until it is everywhere, a maintained package such as [DOMPurify](https://github.com/cure53/DOMPurify) is the choice for markup with tables, images and styles.

### Markdown {#markdown}

Most Markdown parsers let HTML through, and their output is a string of markup like any other. Parse first, and clean what the parser gives. Markdown that ships with the app needs none of this: a file in `content/` is [a page](/docs/guide/markdown), and the build makes the HTML.

## Pitfalls {#pitfalls}

**"Trusted" is about who can write it.** Text from your own database was typed by somebody. If a customer, a guest or a partner's import can reach the field, clean it at the point where it is shown.

**Thane does not look inside the box.** `@click`, `${…}` and component names mean nothing in a string. For a link that has to do something, put one handler on the box and look at `event.target`.

**The addresses in attributes are yours to check.** The same care goes for `href=${user.website}` in a normal template. The value is written as it is, and `javascript:` is a valid address.

## Accessibility {#accessibility}

An editor's markup often starts at `<h1>`, in the middle of a page that has one. The list above allows `<h3>` alone, which keeps the outline of the page in your hands. If you allow images, copy `alt` and refuse an image without one.
