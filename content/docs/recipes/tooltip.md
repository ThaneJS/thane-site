---
title: Show a tooltip
heading: Show a tooltip in Thane
description: A tip that shows on hover and on focus, goes away on Escape, can be pointed at, and gives an icon button its name.
group: Overlays
order: 1130
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [hint, hover, title attribute, icon button, label]
comingFrom:
  react: "`Tooltip` of Radix or React Aria, or `useState` with `onMouseEnter` and `onFocus`."
  vue: "The `v-tooltip` directive of Floating Vue, or `ref` with `@mouseenter` and `@focus`."
  svelte: "An action or attachment that adds the listeners, or `Tooltip` of Bits UI."
  solid: "`Tooltip` of Kobalte, or a `use:` directive."
  angular: "The `matTooltip` directive."
related: [/docs/recipes/dropdown, /docs/recipes/render-outside-the-parent, /docs/guide/events, /docs/guide/accessibility]
---

`↺` is a sign that not everybody knows. Point at it, or go there with Tab, and it says what it does.

<Example id="tooltip" />

## How it works {#how-it-works}

The tip is in the page from the start, and `shown` only decides whether it can be seen. Hover and focus both write that signal. The listeners are on the element around the button, so the way from the button to the tip does not count as leaving.

The waiting is CSS. `visibility` and `opacity` change after a delay of 300 ms when the class arrives, and without one when it goes. A pointer that crosses the toolbar on its way elsewhere leaves no trail of tips.

Escape needs a listener on the document, since a tip that the pointer brought has no focus near it. The `effect()` adds the listener while the tip shows, and `onCleanup()` takes it away again. Ten hidden tips listen to nothing.

## Variations {#variations}

### A tip that adds to a name {#a-tip-that-adds}

Here the sign is no name, so the tip is the name: `aria-labelledby`. A button that reads "Send" and has a tip such as "Goes out at 18:00" keeps its own name. Point at the tip with `aria-describedby` instead, and a screen reader says both.

### At the edge of the window {#at-the-edge}

This tip is placed by CSS and may be cut off at the side of a box that hides its overflow. [Render outside the parent](/docs/recipes/render-outside-the-parent) shows the way out: `popover="manual"`, opened and closed by the same handlers.

## Pitfalls {#pitfalls}

- **`title` is no replacement.** Browsers show it to a resting mouse, and not to someone with a keyboard or a touch screen.
- **There is no hover on a phone.** A tip can explain a control, and it cannot be the one place with the price or the deadline. Write such things on the page.
- **No links or buttons inside.** Nobody can reach them with Tab, as the tip has no place in the order. A [popover with a button](/docs/recipes/dropdown) is the thing for that.
- **`display: none` and a transition.** The tip uses `visibility`, which can wait. `display` changes at once, so the delay would be lost.

## Accessibility {#accessibility}

Content that appears on hover or focus has three duties in WCAG 2.2 (criterion [1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)). It can be dismissed, here with Escape. The pointer can go onto it, which the strip under the tip makes possible. And it stays until the user leaves.

A text that is hidden with `visibility` still counts for `aria-labelledby`, so the button has its name before the tip has ever been shown.
