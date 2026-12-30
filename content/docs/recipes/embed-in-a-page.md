---
title: Embed a component in a page
heading: Embed a Thane component in an existing page
description: Mount into elements that a server's page already has, pass them its data, and load one script with a name that stays the same.
group: Working with other code
order: 1920
status: built-in
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`createRoot(element).render()` for each place."
  vue: "`createApp(Reviews, props).mount(element)` for each place."
  svelte: "`mount(Reviews, { target, props })`, which looks the same here."
  solid: "`render(() => <Reviews />, element)` for each place."
  angular: "`createApplication` with `createCustomElement`, or a component bootstrapped into the page."
related: [/docs/migrate/into-an-existing-page, /docs/recipes/custom-elements, /docs/recipes/micro-frontends, /docs/reference/mount]
---

The shop's pages come from a server that has written them for ten years, and nobody plans to change that. You want live reviews under each tea. A component can go into an element of a page that it knows nothing else about.

<Example id="embed-in-a-page" />

The headings and the texts are the server's. Two elements say `data-reviews`, and each of them got a component with its own state.

## How it works {#how-it-works}

**The page has the places.** In the HTML from the server they look like this, with a text for visitors whose browser runs no script:

```html
<h2>Assam</h2>
<p>Malty, and good with milk.</p>
<div data-reviews="Assam">Reviews need JavaScript.</div>

<script type="module" src="/reviews/main.js"></script>
```

**The entry fills them.** `mount()` takes the element as `target`, and the component's props as `props`. It adds to what is in the element, so `replaceChildren()` takes the fallback text out first. Data of the server is in `data-` attributes, and `dataset` reads them.

**The build makes one script.** It gets a fixed name, since the server's template has to write it down:

```json title="thane.config.json"
{
  "commands": {
    "build": { "prod": true, "hashFileNames": false, "outDir": "../server/public/reviews" }
  }
}
```

A folder outside the project is not emptied before a build. An `index.html` is written there too, which nobody has to use.

A module script runs when the page has been read. The elements are therefore there, wherever in the page the script tag stands.

## Variations {#variations}

### More data than an attribute holds {#json-in-the-page}

A list goes into a script element that is no script, and the entry parses it:

```html
<script type="application/json" id="reviews-data">[{ "by": "Ada", "text": "Malty." }]</script>
```

Text that users wrote must be escaped there. A `</script>` in a review would end the element.

### Several components {#several-components}

Write one entry with a loop for each attribute. All of them then share one copy of Thane, and a [store](/docs/guide/shared-state) that two of them import is the same store for both. Two entries that are built apart share neither.

### A place that comes and goes {#places-that-come-and-go}

Older scripts and other frameworks remove elements without telling anyone. `mount()` returns a handle, and `unmount(handle)` stops the effects and timers of that component. When nobody can tell you the moment, use a [custom element](/docs/recipes/custom-elements), which is told by the browser.

### Only when it is seen {#only-when-seen}

For something far down on a long page, let an `IntersectionObserver` call `mount()` when the place is near. If the component is large, import it in the same callback.

## Pitfalls {#pitfalls}

- **The page's styles reach the component.** There is no shadow DOM between them. That gives you the site's font and colours, and also its `button { … }` rule. The component's own styles stay inside it.
- **A script with a fixed name is cached by name.** Send it with `Cache-Control: no-cache`, or let the server add a version to the address.
- **`:host` is the element of the page.** When a component is mounted, its styles for `:host` apply to the target. Give a component that is embedded a target that has no layout of its own.
- **Routes belong to a whole page.** Embed components without routes, and leave the address bar to the server.

## Accessibility {#accessibility}

The headings around the component stay the server's, so start inside it at the level that comes next. The number of likes is a `role="status"`, because it changes away from the button that was pressed.
