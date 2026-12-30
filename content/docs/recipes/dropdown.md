---
title: Build a dropdown menu
heading: Build a dropdown menu in Thane
description: A button and a popover. The browser opens it, closes it and keeps it on top, and forty lines add the place, the arrow keys and the focus.
group: Overlays
order: 1120
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [menu, popover, context menu, select, click outside]
comingFrom:
  react: "`useState` with an outside-click hook, or `DropdownMenu` of Radix and `Menu` of Headless UI."
  vue: "`v-if` with `onClickOutside` from VueUse, or `Menu` of Headless UI."
  svelte: "An `{#if}` with a click-outside action or attachment, or a headless library such as Bits UI."
  solid: "`<Show>` with a click-outside directive, or `DropdownMenu` of Kobalte."
  angular: "`cdkMenuTriggerFor` of the CDK, or `mat-menu`."
related: [/docs/recipes/keyboard-patterns, /docs/recipes/tooltip, /docs/recipes/render-outside-the-parent, /docs/guide/element-refs]
---

Each row has a few actions, too many for buttons of their own. They go in a menu, and the menu is a `popover`: an attribute of HTML that brings the top layer, Escape and the click outside with it.

<Example id="dropdown" />

## How it works {#how-it-works}

**The button is told which popover is its own.** `popoverTargetElement` takes the element itself, so no `id` has to be unique on a page with fifty menus. From then on the browser opens and closes the menu for the button, and tells assistive technology whether it is open.

**It is placed as it opens.** `beforetoggle` fires before the menu is painted. `place` reads where the button is and writes `left` and `top`, counted from the top of the page. That way the menu scrolls along with its row.

**The focus goes in, and the keys take over.** `toggle` fires when the menu is there, and the first item gets the focus. The one `@keydown` on the menu serves all of its items: the arrows go round, Home and End jump, Tab closes.

**Choosing closes first.** `choose` hides the menu and focuses the button, and runs the action after that. An action that moves the focus somewhere else, as "Remove" does, has the last word.

### Why each book is a signal {#why-signals}

A row whose object is replaced gets new children, because a child in a row takes its item's fields as plain values. The menu would be made anew each time a book is marked, and the focus would go with the old one. With a signal for each book the row stays, and the label in it follows. [Lists](/docs/guide/lists) has more on the two shapes.

## Variations {#variations}

- **A panel that is no menu.** For a filter with checkboxes, or a card with details, leave out `role="menu"`, `role="menuitem"` and the arrow keys. A popover with buttons and fields in it is complete, and Tab walks through it.
- **Choosing a value.** For one of a fixed list, a `<select>` with `bind:value` is less work and better on a phone.
- **Placed by CSS.** Anchor positioning replaces `place` in browsers that have `position-area`: Chrome 129, Safari 26 and Firefox 147, by the tables of [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning) in December 2026.

## Pitfalls {#pitfalls}

**The menu near the edge.** `place` does not look at how much room is left. When a menu can open at the bottom of the window, compare `bottom + menu.el.offsetHeight` with `innerHeight` in the `toggle` handler, and put it above the button.

**Firefox before 125 has no popover.** Thane's apps run from Firefox 117, and there the menu lies open in the page and does not close. Check your visitors, or load a polyfill.

**`position: fixed` stays behind.** With it the menu keeps its place on the screen while its row scrolls away. `absolute` in the top layer is measured from the page.

## Accessibility {#accessibility}

- The button has three dots and nothing to read, so `aria-label` names the row as well: "Actions for Middlemarch". `aria-haspopup="menu"` says what will open.
- `role="menu"` is a promise that the arrow keys work. Items have `tabindex="-1"`, and Tab leaves the menu in one step.
- Escape and every choice return the focus to the button. When the row is gone, the heading of the list gets it.
