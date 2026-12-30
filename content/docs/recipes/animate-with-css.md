---
title: Animate with CSS
heading: Animate with CSS in Thane
description: A signal changes a class or a style, and a transition does the moving. Keyframes are for what repeats, and animate() for what starts again.
group: Styling
order: 1020
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [animation, transition, keyframes, easing, web animations, spring]
comingFrom:
  react: "CSS as here, or `<motion.div animate={…}>` of Motion."
  vue: "CSS as here, `<Transition>` for what comes and goes, or `useTransition` from VueUse."
  svelte: "`Tween` and `Spring` from `svelte/motion`, or `transition:` for what comes and goes."
  solid: "CSS as here, or `createSpring` of Solid Primitives."
  angular: "CSS as here, with `animate.enter` and `animate.leave` for what comes and goes."
related: [/docs/recipes/enter-and-leave, /docs/recipes/page-transitions, /docs/recipes/reduced-motion, /docs/guide/classes-and-styles]
---

Thane has no animation library, and most interfaces need none. The browser can move anything from one value to another, and all that is missing is something to change the value. That is what a signal is for.

<Example id="animate-with-css" />

## How it works {#how-it-works}

**A style with a number in it.** The bar has `scale: ${…} 1` in its `style`. When `step` changes, Thane writes that property and nothing else, and `transition: scale 400ms` takes it there. A click in the middle turns it round from where it is, because a transition always starts from the present value.

**A class for a state.** `class:reached` colours each step of the order. The delay of 200 ms makes the words follow the bar.

**Keyframes for what goes on.** The parcel shakes for as long as it has the class `moving`. `@keyframes` belong to their component, so another one may have a `bump` of its own.

The element has to stay the same for any of this. A `repeat()` with a key keeps its rows, and `when()` keeps its branch while the condition stays true.

## Variations {#variations}

### The same animation again {#again}

Setting a class that is already there starts nothing. For a jump at every click, ask the element itself:

<Example id="animate-with-css-on-change" />

`animate()` is part of the browser. Every call plays from the start, also when the last one has not finished. The `ref()` gives the element, and the line after the write already sees the new number.

### A value that a script needs {#a-value-in-script}

A number that counts up, or a chart that grows, may need each value between. A loop with `requestAnimationFrame()` that writes a signal does it. Cancel it in `onCleanup()`. Sixty writes a second to one text are no trouble, and a list of a thousand rows that depends on that signal is.

### Curves {#curves}

`cubic-bezier(0.34, 1.56, 0.64, 1)` goes a little too far and comes back. The CSS function `linear()` takes a list of points and draws any curve, a bouncing ball included.

## Pitfalls {#pitfalls}

**Moving with `width`, `top` or `margin`.** Each frame makes the browser lay out the page again. `translate`, `scale`, `rotate` and `opacity` are done at the end, when the page is already drawn, and stay smooth while a script is busy. That is why the bar is scaled and not widened.

**The first drawing does not move.** A transition needs a value to come from. An element that has only now been added starts with its final one. [Enter and leave](/docs/recipes/enter-and-leave) has the ways to give it a beginning.

**`transition: all`.** It also moves what you will change next year, such as a colour of the theme or the outline of the focus. Name the properties.

**An animation from another component.** `animation: bump` in the parent does not find the `@keyframes bump` of a child. For one that is shared, put it in a global stylesheet.

## Accessibility {#accessibility}

All movement is inside `@media (prefers-reduced-motion: no-preference)`, so it is only there for people who have not turned it off. The bar and the steps still change for the others, at once. `animate()` is a script and does not know that rule, which is why the second example asks `matchMedia` first.

The order says in words where it is. The shaking parcel adds nothing that is missing for those who do not see it.
