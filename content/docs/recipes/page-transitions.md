---
title: Animate page changes
heading: Page transitions in Thane
description: One option hands the change of page to the browser's view transitions. A name on two elements makes one grow into the other.
group: Routing
order: 860
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [view transitions, shared element, hero animation, cross-fade, route animation]
comingFrom:
  react: "`viewTransition` on `<Link>` in React Router, or `<AnimatePresence>` of Motion."
  vue: "`<Transition>` around the component of `<RouterView>`."
  svelte: "`onNavigate` with `document.startViewTransition()` in SvelteKit."
  solid: "`document.startViewTransition()` around the navigation, or `solid-transition-group`."
  angular: "`withViewTransitions()`."
related: [/docs/recipes/enter-and-leave, /docs/recipes/animate-with-css, /docs/recipes/reduced-motion, /docs/recipes/scroll-restoration]
---

Click a tin. It moves to its place on the next page and grows, while the rest fades. Neither page knows about the other, and no script measures anything.

<Example id="page-transitions" />

## How it works {#how-it-works}

**One option.** `transition: viewTransition`, imported from `thane/router`, wraps each change of page in `document.startViewTransition()`. The browser takes a picture, the router swaps the pages, and the browser animates from the picture to the result. With nothing else you get a cross-fade.

**A name on two elements.** `view-transition-name: tin-assam` is on the small tin in the list and on the large one on the page. When a name is in both pictures, the browser moves and resizes that element instead of fading it. The name comes from the id, as it may be on one element only.

**The speed is global CSS.** `::view-transition-group(*)` and its relatives belong to the document. The styles of a component do not reach them, so they are registered in `main.ts` with `registerGlobalStyles()`. A global stylesheet works as well.

The first page of a visit is shown at once, and back and forward are animated like any link. A page that has to be fetched is fetched first, so the animation never waits halfway.

## Variations {#variations}

### Slide, and do not fade {#slide}

```css title="src/global.css"
@keyframes leave {
  to {
    translate: -40px 0;
    opacity: 0;
  }
}
@keyframes arrive {
  from {
    translate: 40px 0;
    opacity: 0;
  }
}
::view-transition-old(root) {
  animation: 180ms ease-in both leave;
}
::view-transition-new(root) {
  animation: 220ms ease-out both arrive;
}
```

### Leave the header out {#leave-the-header-out}

Give the header a name of its own, such as `view-transition-name: header`. It is then a picture by itself, the same before and after, and stands still while the page under it changes.

### A change within a page {#within-a-page}

Thane updates the page as you write a signal, so `document.startViewTransition(() => sorted(true))` animates a list that is put in order. [Enter and leave](/docs/recipes/enter-and-leave) has one that runs.

## Pitfalls {#pitfalls}

- **The same name twice.** Two elements with one name on a page make the browser skip the animation. In a list, make the name from the id.
- **Long animations.** While it runs, the browser shows pictures, and a click lands on a picture. A quarter of a second is enough.
- **An older browser shows no animation.** Chrome and Edge have view transitions from version 111, Safari from 18 and Firefox from 144. Before that the pages are swapped at once, and nothing breaks.

## Accessibility {#accessibility}

An element that flies across the screen is the kind of movement that makes people ill. The example turns all of it off under `prefers-reduced-motion: reduce`, and that rule is not optional: the browser does not do it for you. If you would rather keep the fade, stop only the `::view-transition-group(*)`, which is the part that moves.
