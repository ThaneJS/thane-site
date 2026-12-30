---
title: Load code on demand
heading: Load code on demand in Thane
description: Fetch a heavy component or library when somebody asks for it, with import() in an action, and mount what arrives.
group: Performance
order: 1300
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [lazy component, dynamic import, code splitting, defer, suspense]
comingFrom:
  react: "`lazy(() => import('./SeatMap'))` inside `<Suspense>`."
  vue: "`defineAsyncComponent(() => import('./SeatMap.vue'))`."
  svelte: "`{#await import('./SeatMap.svelte')}`, and the component as a variable."
  solid: "`lazy(() => import('./SeatMap'))` inside `<Suspense>`."
  angular: "`@defer (on interaction)`, with `@loading` and `@error`."
related: [/docs/recipes/lazy-pages, /docs/recipes/analyse-the-bundle, /docs/guide/saving-data, /docs/reference/mount]
---

Most people take any seat. The map of the carriage is for the few who care, so its script should come when one of them asks. Press the button and see the list below it grow by one file.

<Example id="load-code-on-demand" />

A page of its own is split in the [route table](/docs/recipes/lazy-pages). This is for a part of a page.

## How it works {#how-it-works}

**`import()` makes the file.** The build sees it, and puts `components/SeatMap.ts` and what only that needs into a script of its own. The path has to be written out, or the build does not know what to put there.

**An `action()` keeps track.** `showMap.pending()` changes the text of the button while the script is under way, and `showMap.error()` has the reason if it does not come. A second click in the meantime cannot start it twice, as the button is disabled.

**`mount()` puts it in its place.** A template is compiled ahead of time and cannot name a component that is not there yet. So the page keeps an empty `<div>`, and the component is mounted into it. `seat` is passed as a signal, and that is how the choice comes back: both sides read and write the same one.

**It goes when the page goes.** What you mount by hand is not a child of the component, so `onCleanup()` unmounts it. And because the script may arrive after the visitor has left, the action looks first whether its place is still on the page.

## Variations {#variations}

### A library, and not a component {#a-library}

For a function there is nothing to mount. Import it in the action and use it:

<Example id="load-code-on-demand-function" />

The library stays out of the first download, also when a dozen pages can export. The browser keeps the module, so only the first use waits.

### Before the click {#before-the-click}

`@pointerenter=${() => void import('./SeatMap.js')}` on the button starts the download when the pointer arrives. It is the same `import()`, and the browser fetches the file once.

### When it scrolls into view {#when-visible}

For a chart far down the page, watch the empty `<div>` with an `IntersectionObserver` in `onMount`, and call the action from there. Disconnect the observer in `onCleanup()`.

## Pitfalls {#pitfalls}

**Trying again does not help.** When an `import()` has failed, the browser remembers it, and the next one fails without asking the network. That is why the message offers a reload. Clicking the same button for ever would be worse than no button.

**One ordinary import undoes it.** If any file of the first download has `import { SeatMap } from …`, the code is in there and the `import()` finds it. `import type` is fine, as it leaves nothing behind. [Analyse the bundle](/docs/recipes/analyse-the-bundle) shows where a module went.

**Small things.** The seat map of this example is not worth a request of its own, and is here to be read. A map library, an editor or a PDF maker is.

**A jump in the layout.** What arrives pushes the rest of the page down. Give the place a `min-height` when you know how tall it will be.

## Accessibility {#accessibility}

The button that was pressed goes away when the map is there, and takes the focus along. If the new part is what the user wanted next, focus something in it after `mount()`: its heading, or the first seat. The failure is in a `role="alert"`, so a screen reader says it as well.
