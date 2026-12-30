---
title: Trap focus
heading: Trap the focus in Thane
description: Make the rest of the page inert while a panel is open, move the focus in, and give it back at the end. No list of focusable elements is needed.
group: Overlays
order: 1150
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [focus trap, inert, side panel, drawer, sheet, aria-modal]
comingFrom:
  react: "`focus-trap-react`, or `FocusScope` of Radix and React Aria."
  vue: "`useFocusTrap` from `@vueuse/integrations`."
  svelte: "An action that listens for Tab, or the `focus-trap` package."
  solid: "`createFocusTrap` of `solid-focus-trap`, or the `focus-trap` package."
  angular: "The `cdkTrapFocus` directive of the CDK."
related: [/docs/recipes/modal, /docs/recipes/manage-focus, /docs/guide/element-refs, /docs/guide/accessibility]
---

A panel over the page is only half built while Tab still wanders off behind it. The old remedy listens for Tab and works out which element is the last. The attribute `inert` turns the task round: everything else is switched off, and the browser does the rest.

<Example id="trap-focus" />

Open the basket and press Tab a few times. The three links on the left are never reached.

If your panel can be a `<dialog>`, use that. `showModal()` does all of this by itself, and [Open a modal](/docs/recipes/modal) shows how. This recipe is for a panel that lies beside the page, or that is part of your layout.

## How it works {#how-it-works}

1. **The page and the panel are neighbours.** `<main>` and `<aside>` have one parent. An inert element takes everything in it along, so a panel inside `<main>` would be dead too.
2. **`inert` follows the signal.** `${open() ? '' : null}` writes the attribute with an empty value, or leaves it out. A plain `${open()}` would write `inert="false"`, and that is as inert as any other value.
3. **Write, then focus.** Thane updates the page during the write to `open`. On the next line the panel is there, and `heading.el` is its heading. No timer and no "next tick" is needed.
4. **Back to where it was.** `hide` closes the panel, which makes `<main>` usable again, and then focuses the button. In the other order the button would still be inert and would refuse.

## Variations {#variations}

### Who opened it? {#who-opened-it}

With several buttons for one panel there is no single `opener`. Keep `event.currentTarget` of the click in a variable when the panel opens, and focus that element at the end. If it has left the page meanwhile, take the nearest heading.

### On a phone only {#on-a-phone-only}

A side panel that covers the page on a narrow screen and stands beside it on a wide one needs the trap in the first case alone. Make `inert` depend on both signals. [Mobile and desktop](/docs/recipes/mobile-and-desktop) has one that follows the width.

## Pitfalls {#pitfalls}

**A trap with no way out.** Escape, a visible "Close" and the action itself should all end it. Whoever is in the panel can reach nothing else on the page.

**Toasts and menus in the shell go silent.** If your toasts are inside the inert part, their buttons do not work and a screen reader does not read them. Put them next to both, not in `<main>`.

**A trap where none is needed.** A menu, a tip or a filter that leaves the page usable should let go of the focus. Tab moves on, and the panel closes or stays.

## Accessibility {#accessibility}

- `role="dialog"` with `aria-modal="true"` and `aria-labelledby` says that this is a room of its own, and which one.
- The focus goes to the heading. Someone who hears the page gets the name of the panel first, and Tab goes on to the first field. In a panel that is one field, focus that field.
- The browser gives inert content no look of its own. The example fades it, so that people who see the page know as much as those who hear it.
