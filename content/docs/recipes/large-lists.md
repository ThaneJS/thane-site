---
title: Show a very large list
heading: Large lists in Thane
description: Keep only the rows in view on the page. A windowed list in forty lines, what it breaks, and the cheaper things to try first.
group: Performance
order: 1310
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [virtual list, virtual scroll, windowing, virtualization, infinite scroll]
comingFrom:
  react: "`react-window`, or `useVirtualizer` of TanStack Virtual."
  vue: "`useVirtualList` from VueUse, or `vue-virtual-scroller`."
  svelte: "`createVirtualizer` of TanStack Virtual."
  solid: "`createVirtualizer` of TanStack Virtual, or `VirtualList` of Solid Primitives."
  angular: "`<cdk-virtual-scroll-viewport>` with `*cdkVirtualFor`."
related: [/docs/guide/lists, /docs/recipes/pagination, /docs/recipes/infinite-list, /docs/recipes/measure-updates]
---

Ten thousand rows are quickly made and slowly drawn. The browser has to style, lay out and keep every one of them, seen or not. This list has all of its invoices and only the rows around the view:

<Example id="large-lists" />

Drag the scrollbar to the end, or search for "potters". The line below says how many rows are really there.

## How it works {#how-it-works}

**The list is as tall as if it were complete.** `height` is the number of invoices found times the 40 pixels of a row, so the scrollbar is right. `padding-top` stands for the rows above that are left out.

**Scrolling writes one number.** `top` gets the scroll position, many times a second. `first` is a `computed()` from it that divides by the height of a row and rounds down. It has a new value once in 40 pixels, and until then nothing that reads it runs again.

**`repeat()` reuses the rows.** With a key, a step of one row takes away one element at one end and adds one at the other. The fifteen others stay as they are.

**A few rows more than fit.** `AROUND` rows above and below the view are there already when a fast scroll gets ahead of the next frame.

When the search finds less, `first` must not point past the end. It is held to `found().length - COUNT`, and never goes below zero.

## Variations {#variations}

### First, try without {#try-without}

A thousand short rows are no trouble for a present browser, and a change to one of them writes to that one. [Measure it](/docs/recipes/measure-updates) on a slow phone before you build a window. If it is the first drawing that takes long, CSS can put off the rows that are out of view:

```css
li {
  content-visibility: auto;
  contain-intrinsic-size: auto 40px;
}
```

All rows are then in the page, and find-in-page, printing and links to a row still work. MDN has it from Chrome 85, Firefox 125 and Safari 26, and in others it does nothing.

### Pages instead {#pages-instead}

Few people read to row 4,000. A search field and [pages](/docs/recipes/pagination) of fifty say where you are, have an address, and need none of this. For a feed that people do scroll through, [an infinite list](/docs/recipes/infinite-list) adds rows as they come.

### Rows of different heights {#different-heights}

This arithmetic needs one height for every row. If yours differ, keep the height of each row once it has been measured, and add them up. That is considerably more code. A library that only does the arithmetic can be used in a store: give it the scroll position, and render what it returns.

## Pitfalls {#pitfalls}

- **A row that grows.** Text that wraps to a second line breaks the sum. The stylesheet holds every row to `height: 40px`, so set `overflow: hidden` and an ellipsis for long names.
- **State inside a row.** A row that scrolls out of view is removed, together with what was typed or opened in it. Keep that in a signal outside the list, under the id of the row.
- **Find in the page.** Ctrl+F finds only the rows that are there. Offer a search of your own, as here.
- **Very tall elements.** Browsers have a limit for the height of an element, some tens of millions of pixels. A million rows of 40 pixels are too much for it.

## Accessibility {#accessibility}

A screen reader counts the rows it finds, and would say "list with 16 items". `aria-setsize` and `aria-posinset` tell it that this is row 5,997 of 10,000.

The scrolling box has `tabindex="0"` and a name, so that it can be reached with Tab and scrolled with the arrow keys. The number of results is in a `role="status"`.
