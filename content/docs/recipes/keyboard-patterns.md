---
title: Keyboard patterns
heading: Tabs and toolbars for the keyboard in Thane
description: One stop for the Tab key and arrow keys inside it, known as a roving tabindex. Built for tabs, and for a toolbar.
group: Accessibility
order: 1420
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [roving tabindex, arrow keys, tablist, tabs, toolbar, aria]
comingFrom:
  react: "`Tabs` of Radix or React Aria, or `onKeyDown` with an array of refs."
  vue: "`TabGroup` of Headless UI, or `@keydown` with template refs."
  svelte: "`Tabs` of Bits UI, or `onkeydown` with `bind:this` in an array."
  solid: "`Tabs` of Kobalte, or `onKeyDown` with refs."
  angular: "`FocusKeyManager` of the CDK, or `mat-tab-group`."
related: [/docs/recipes/manage-focus, /docs/recipes/dropdown, /docs/recipes/keyboard-and-pointer-events, /docs/guide/element-refs]
---

A row of twelve buttons is twelve presses of Tab for whoever wants to get past it. Widgets that belong together are therefore one stop, and the arrow keys move inside. Operating systems have worked like that for decades, and the ARIA roles promise it.

<Example id="keyboard-patterns" />

## How it works {#how-it-works}

### One tab is in the order {#one-in-the-order}

The chosen tab has `tabindex="0"`, and the others have `-1`: a script and a mouse can still reach them, and Tab passes them by. Both `tabindex` and `aria-selected` are worked out from `chosen`, so exactly one tab has each at any time.

### One listener, and a table of keys {#a-table-of-keys}

The handler is on the `tablist`, and the keys of the tabs bubble up to it. The object says where each key leads. A key that is not in it gives `undefined`, and the handler returns before `preventDefault()`: Tab, Enter and every shortcut keep working.

`chosen(next)` updates the page at once. On the next line the new tab can take the focus. `querySelectorAll` on the ref finds the buttons, since a ref cannot be set in a row of `repeat()`.

### The panel is a stop as well {#the-panel}

These panels hold text and nothing that can be focused, so the panel itself has `tabindex="0"`. If yours begins with a link or a field, leave that out.

## Variations {#variations}

### A toolbar remembers where you were {#a-toolbar}

In a set of tabs, going there and choosing are one. In a toolbar they are two: the arrow keys go from tool to tool, and Enter or Space uses one. So the stop is a signal of its own.

<Example id="keyboard-patterns-toolbar" />

`@focus` writes the stop too. Click a button with the mouse, and Tab returns to that same one later. The handlers use the key modifiers of Thane, `@keydown.right.prevent`, which suit a widget with two keys. For tabs the table is shorter.

### When choosing is expensive {#when-choosing-is-expensive}

If a tab loads its content from a server, do not load four panels for someone who arrows past them. Move the focus with the arrows and choose on Enter, as the toolbar does.

### Up and down {#up-and-down}

A vertical list of tabs has `aria-orientation="vertical"`, and uses ArrowUp and ArrowDown. In a language that is written from right to left, ArrowLeft leads to the next tab.

## Pitfalls {#pitfalls}

- **A role without its keys.** `role="tablist"`, `menu` and `toolbar` tell a screen reader to expect arrow keys. If you do not build them, use plain buttons or links. They are always right.
- **Tabs that are pages.** When each tab has an address, it is navigation: links in a `<nav>`, with [active links](/docs/recipes/active-links) to mark the present one.
- **Disabled buttons.** The browser refuses to focus a button with `disabled`. An arrow press then seems to do nothing, and the one stop may be on a button that Tab cannot reach. Use `aria-disabled="true"` and ignore the click.
- **The same id twice.** `id="panel"` is unique as long as there is one set of tabs on a page. In a component that is used twice, make the ids from a prop.

## Accessibility {#accessibility}

The keys, roles and states are those of the ARIA Authoring Practices, which describe [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [toolbars](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [the other widgets](https://www.w3.org/WAI/ARIA/apg/) one by one. `aria-controls` and `aria-labelledby` tie each tab to its panel. In the toolbar, `aria-pressed` says whether a tool is on, and the colour repeats it for the eye.
