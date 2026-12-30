---
title: viewTransition
description: Lets the browser animate the change from one page to the next. Given to mount() as an option, and styled with CSS.
group: API of thane/router
order: 258
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/recipes/page-transitions
  - /docs/reference/mount
  - /docs/reference/register-global-styles
  - /docs/recipes/reduced-motion
---

<Signature of="viewTransition" />

Without it, one page is gone and the next is there, in a single step. With it, the browser takes a picture of the old page, the router puts the new one in, and the browser moves from the first to the second. CSS says how.

## Parameters {#parameters}

None. It is a value for the option `transition` of `mount()`, and the router calls it.

## Returns {#returns}

Nothing for you to use.

## Example {#example}

<Example id="api-view-transition" />

Choose a paint. Its square travels from the list to the page, because both carry the same `view-transition-name`. Everything else fades.

## Usage {#usage}

### Fade the page {#fade}

`mount(App, { routes, transition: viewTransition })` alone gives the browser's own cross-fade. Its length is a rule for `::view-transition-group(*)`.

### Keep the header still {#header}

A header that is the same on both pages does not need to fade into itself. Give it a name of its own in its component's styles, such as `view-transition-name: site-header`, and the browser treats it apart from the rest.

### People who asked for less movement {#reduced-motion}

The browser does not leave the animation out by itself. The rule for `prefers-reduced-motion` in the example does it. The pages still change, at once.

## Caveats {#caveats}

- **The rules for `::view-transition` are global.** These pseudo-elements belong to the document, and a component's styles cannot reach them. Write them with `registerGlobalStyles()` or in a style sheet of the page.
- **A name is on one element at a time.** Two visible elements with one name make the browser skip the animation. In a list, make the name from the entry's `id`.
- **The first page is shown without one,** as there is nothing to come from.
- **Clicks wait.** While the pictures move, a click lands on them and not on the page. Keep it to a few hundred milliseconds.
- **A newer navigation ends the one that is running.**
- **Browsers without view transitions change the page at once.** Chrome and Edge have them from 111, Safari from 18 and Firefox from 144.

## Common mistakes {#common-mistakes}

It looks like a function, so it gets called. That would start one transition, now, when the app is mounted:

<Example id="api-view-transition-called" />
