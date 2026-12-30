---
title: Into an existing page
heading: Moving into a page that exists
description: Replace a site one part at a time. How Thane shares a page with older code or another framework, how the two talk, and when to stop.
order: 60
checked: 2026-12-27
related: [/docs/recipes/embed-in-a-page, /docs/recipes/custom-elements, /docs/recipes/micro-frontends, /docs/guide/shared-state, /docs/reference/configuration]
keywords: [incremental, migration, island, legacy, jquery, widget, custom element]
---

Rewrites that replace everything on one day tend to be postponed until they are cancelled. The other way is to have two worlds on one page for some months, with a border between them that you move. This page is about that border: what crosses it, what leaks through it, and how you know that you are done.

[Embed in a page](/docs/recipes/embed-in-a-page) has the mechanics of the first step. In short, `mount()` takes the element to go into as its `target`, the build writes one script with a fixed name, and the page loads that script as a module.

## Choose the first part {#choose-the-first-part}

Take something that people use, that can break without stopping the business, and that has few neighbours. A search filter, a price calculator and a comment form are good first parts. The page header is a bad one, because everything touches it.

Then look at what the part needs from the page around it:

| It needs | Do this |
| --- | --- |
| Values that the server knows | `data-` attributes on the target, read once and passed as `props` |
| Data that is loaded | The same address that the old code calls, in an async `computed()` |
| To tell older code that something happened | An event on `document` |
| To hear from older code | A listener that writes a signal |
| The colours and sizes of the page | CSS variables. They reach a component as they reach any element |

## One module speaks to the old code {#one-module-at-the-border}

Put everything that crosses the border into one store module. The components read its signals and never learn that there is older code. When that code is gone, you delete a few lines there and no component changes.

Below, the header is the page's own script from years ago. It listens for `basket:changed` and sends `basket:emptied`. The button is a Thane component. Open `stores/Basket.ts` to see both directions:

<Example id="into-an-existing-page" />

An event is a better border than a global variable, as neither side fails when the other is missing. An event sent before anyone listens is lost, though. The part that loads last should read its first value from the page, and not wait for an event.

There should be one owner for each piece of state. Here it is the store, and the old header only shows what it is told. Two copies that are kept equal from both ends will disagree one day.

## Inside another framework {#inside-another-framework}

React, Vue, Svelte, Solid and Angular all want to own the elements they draw. If they remove an element that holds a mounted component, nobody tells the component. A custom element solves this, because the browser reports when it arrives on the page and when it leaves:

<Example id="into-an-existing-page-element" />

The other framework writes `<shop-delivery-cost kilos="3">` and needs no package and no wrapper. In JSX with TypeScript, declare the tag once. An attribute carries text. For a value that changes later, or for an event that goes out, see [Custom elements](/docs/recipes/custom-elements).

Without `unmount()` a removed component would go on working: its timers run, its effects follow their signals, and its listeners stay on `document`.

The two builds stay apart. Thane's templates are compiled by `thane build`, so a component's file cannot be imported by the other app's bundler. What that app loads is the finished script.

## Set up the build {#set-up-the-build}

Keep the new code in a folder of its own with its own `package.json`, next to the old project. Its `thane.config.json` says where the result goes:

```json title="thane.config.json"
{
  "entry": "./src/main.ts",
  "outDir": "../public/scripts/shop",
  "hashFileNames": false,
  "base": "/scripts/shop/"
}
```

Without hashes the file is called `main.js` in every build, so a template on the server can name it. A cache may then hold on to an old version. Send `Cache-Control: no-cache` for this file, or let the server add a version to the address.

`base` goes in front of the script's address in the `index.html` that the build writes. Your page names the script itself, so for you it matters only when you copy the tag from there. A part that is loaded with `import()` is found beside the script that asks for it.

The folder is outside the new project, so a build adds to it and does not empty it first. Give it a folder that holds nothing else, and pass `--empty-out-dir` when old files should go. The build also writes an `index.html` there, which your page does not need.

When the site has a Content-Security-Policy, read [what Thane needs from one](/docs/recipes/content-security-policy) before the first release.

## What leaks through the border {#what-leaks}

**Styles come in.** Components are ordinary elements in the page, without shadow DOM. A rule such as `button { … }` or `* { … }` in the old stylesheet reaches them. That is what you want for the font and the colours. For the rest, set what you depend on in the component's own `styles`. Those rules carry the component's class, so they win against a bare tag name.

**Styles do not go out.** A component's rules apply to the component and to what it holds. `registerGlobalStyles()` is the exception, so leave it out until the page is yours.

**Element ids are shared.** Two parts that both have `id="email"` break each other's labels. The build adds no ids of its own and does not change yours.

**There is one router for each page.** Leave the addresses to the old application, and give the parts plain links. When a whole section has moved, it can become an app with [routes of its own](/docs/guide/routing) under its own path.

**The browsers you support may change.** Thane builds for [browsers from the end of 2023 on](/docs/reference/browser-support), and rewrites nothing for older ones. Check your visitors before the first release, as the old page may have worked for more of them.

## Loosen a rule while you move {#loosen-a-rule}

Code that is pasted from elsewhere can break a rule in thirty places. If that stops you from seeing the page at all, turn the rule into a warning for a while:

```json title="thane.config.json"
{
  "lint": {
    "THANE423": "warning"
  }
}
```

The page will then have the mistake that the message describes. Write down the day on which the line goes away. [Configuration](/docs/reference/configuration) lists the codes that can be changed.

## From parts to an app {#from-parts-to-an-app}

1. **Two or three parts on one page.** Mount them from one entry, so that they share their stores and one copy of the runtime.
2. **A page that is mostly parts.** Turn it around. One component draws the page, and the rest of the old code gets an element that Thane does not touch. [Use a DOM library](/docs/recipes/use-a-dom-library) shows how to give away an element.
3. **A section with several such pages.** Now a router pays for itself. Give the section `defineRoutes()` and its own `index.html`.
4. **The rest.** Delete the border module line by line. When it is empty, the move is finished.

You can stop after any of these steps. A site that is happy with three parts and a server that writes HTML has no reason to become a single-page app.

## Several teams, several builds {#several-teams}

Two scripts that were built separately each carry their own copy of Thane, and their signals know nothing of each other. That works, and each script pays for its own copy. They can talk through events, as the old header does here. [Micro-frontends](/docs/recipes/micro-frontends) covers what it takes to share more.
