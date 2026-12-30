---
title: Restore the scroll position
heading: Scroll restoration in Thane
description: A new page starts at the top, and back returns to where you were. What the router does by itself, how to change it, and what defeats it.
group: Routing
order: 850
status: built-in
since: 0.2.0
checked: 2026-12-27
keywords: [scroll to top, back button, scroll position, hash link, anchor]
comingFrom:
  react: "`<ScrollRestoration>` of React Router."
  vue: "`scrollBehavior(to, from, savedPosition)` of Vue Router."
  svelte: "SvelteKit does it, and `data-sveltekit-noscroll` turns it off for a link."
  solid: "Solid Router scrolls to the top, and `noScroll` on `<A>` prevents it."
  angular: "`withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })`."
related: [/docs/guide/routing, /docs/guide/loading-data, /docs/recipes/page-transitions, /docs/recipes/infinite-list]
---

Scroll halfway down a list, open something, go back, and be at the top again: few things annoy people as reliably. In an app with routes Thane takes care of it, and there is nothing to call.

<Example id="scroll-restoration" />

## How it works {#how-it-works}

The router keeps the position with the entry in the history. It writes it when the scrolling pauses and before each navigation, and not on every scroll event, since browsers limit how often a page may do that.

| How you arrive | Where the page starts |
| --- | --- |
| A link, or `navigate()` | At the top |
| A link with a `#section` | At the element with that `id` |
| Back or forward | Where you were |

A position can only be restored on a page that is long enough. The router therefore sets it in the same step in which the page appears, and again a moment later, for content that changes height as it settles.

## Variations {#variations}

### Keep the position on a new page {#keep-the-position}

`mount()` takes the settings next to the routes:

```js title="src/main.ts" unchecked="one call, with the options that change it"
mount(App, {
  routes,
  scrollRestoration: { resetOnNavigate: false },
});
```

`restoreOnBackForward: false` leaves out the other half. `top` sets another start, for instance below a banner. With `scrollRestoration: false` the router leaves the position alone, and a link opens the next page wherever the last one was scrolled to.

### Smooth, or not {#smooth}

`behavior: 'smooth'` animates the way there. On a page of a different length that is a long ride past things nobody asked to see. Keep it for links within one page, in CSS: `scroll-behavior: smooth` inside `@media (prefers-reduced-motion: no-preference)`.

### A header that stays on top {#sticky-header}

A sticky header hides the first lines of a section you jump to. `scroll-margin-top: 5rem` on the headings makes room.

## Pitfalls {#pitfalls}

**Content that loads after the page.** A list from an async `computed()` is not there yet when the router restores the position. The page is short, and the browser stops at its end. Load the list in the page's `load` instead, `definePage('/', load, setup)`: the page then appears complete, and in the right place. [Loading data](/docs/guide/loading-data) compares the two.

**Images without a size.** They push the text down as they arrive. `width` and `height` on every `<img>` reserve the room.

**A scrolling box inside the page.** The router restores the window. If your layout scrolls a `<main>` with `overflow: auto`, its position is yours to keep. Letting the document scroll, with a `position: sticky` menu, saves that work and suits phones better.

## Accessibility {#accessibility}

The scroll position is what eyes follow, and the focus is what the keyboard and a screen reader follow. The router moves the first and not the second. When you focus the heading of a new page, use `focus({ preventScroll: true })`, or the browser scrolls to it and undoes the restoring. [Manage focus](/docs/recipes/manage-focus) has the component.
