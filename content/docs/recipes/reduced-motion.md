---
title: Respect reduced motion
heading: Respect reduced motion in Thane
description: Follow the system's setting in CSS, read it in a signal where a script moves things, and let people choose for your site alone.
group: Accessibility
order: 1430
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [prefers-reduced-motion, animation, vestibular, matchMedia, accessibility]
comingFrom:
  react: "`useReducedMotion` of Motion, or a `useMediaQuery` hook."
  vue: "`usePreferredReducedMotion` from VueUse."
  svelte: "`prefersReducedMotion.current` from `svelte/motion`."
  solid: "`createMediaQuery` of Solid Primitives."
  angular: "`BreakpointObserver` of the CDK, or `matchMedia` in a service."
related: [/docs/recipes/animate-with-css, /docs/recipes/enter-and-leave, /docs/recipes/page-transitions, /docs/recipes/dark-theme]
---

Large movements on a screen make some people dizzy or sick. Their system has a switch for it, and a page can read that switch. The ferry below obeys it, and has a switch of its own for people who only mind it here.

<Example id="reduced-motion" />

## How it works {#how-it-works}

**`matchMedia` becomes a signal.** `systemCalm` starts from the present setting and is written when the system's setting changes, also while the page is open. The listener is added once, in a module, and lives as long as the app.

**`calm` settles it.** The reader's own choice wins, and `system` means that there is none. Components read this one computed and need not know how it is made.

**The class is there when things may move.** `.moving` turns the animation on. A page without the class, or a rule that somebody forgot, stands still, which is the safer mistake.

## Variations {#variations}

### Without a script {#without-a-script}

Most components need no signal at all. If your site has no switch of its own, a media query in the component's `css` does it:

```css
@media (prefers-reduced-motion: no-preference) {
  .card {
    transition: translate 200ms;
  }
}
```

Written this way round, motion is what you add for those who have not declined it.

### Animations started by a script {#by-a-script}

`element.animate()` and `scrollIntoView({ behavior: 'smooth' })` know nothing of your CSS. Ask `calm()` in the handler: `target.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })`. For a page transition of the router, a media query on `::view-transition-group(*)` does the same, as [page transitions](/docs/recipes/page-transitions) shows.

### Remember the choice {#remember-the-choice}

`chosen` starts at `system` on each visit. To keep it, read `localStorage` for its first value and write it in an `effect()`: [save on the device](/docs/recipes/save-on-the-device) has the code and what can go wrong.

## Pitfalls {#pitfalls}

**Less is not none.** A short fade or a change of colour is fine for nearly everyone, and it still shows what changed. What troubles people is movement over a distance, zooming, parallax and things that never stop.

**A blanket rule that breaks your code.** A global `animation: none !important` also cancels the `animationend` event. If a row is removed when its animation ends, it then stays for ever. [Enter and leave](/docs/recipes/enter-and-leave) keeps a fade for that reason.

**Video and moving pictures.** An `autoplay` attribute does not read the setting. Leave it out when `calm()` is true, and show the first frame.

## Accessibility {#accessibility}

The setting covers people who have found it. For movement that starts by itself, lasts longer than five seconds and stands beside other content, WCAG 2.2 asks for a way to stop it, whatever the system says ([2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). A visible switch like this one answers both.

The ferry is a drawing, so it has `role="img"` and a label. The sentence below it says in words whether it moves.
