---
title: Infinite scroll
heading: Build an infinite list in Thane
description: An IntersectionObserver at the end of the list asks for one more page. Rows are kept when a request fails, and the end is said in words.
group: Loaded data
order: 530
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [infinite scroll, load more, IntersectionObserver, endless list, feed, useInfiniteQuery]
comingFrom:
  react: "`useInfiniteQuery` of TanStack Query and an `IntersectionObserver` in `useEffect`."
  vue: "`useInfiniteScroll` of VueUse, or `useInfiniteQuery`."
  svelte: "An `IntersectionObserver` in an action or attachment, with an array in `$state`."
  solid: "`createInfiniteScroll` from Solid Primitives."
  angular: "The virtual scroll of the CDK with a `DataSource`, or an `IntersectionObserver` in a directive."
errors: [THANE436]
related: [/docs/recipes/pagination, /docs/recipes/large-lists, /docs/guide/element-refs, /docs/guide/loading-data]
---

Scroll the log. More comes before you reach the end, the third page fails the first time, and the fifth is the last.

<Example id="infinite-list" />

## How it works {#how-it-works}

### Count the pages that are wanted {#wanted}

`wanted` is a number and the only thing that scrolling changes. The async computed reads it and loads the pages that are missing. The ones it has are in `kept`, an array in the setup, so going from three pages to four is one request.

The array is no signal, because nothing shows it. The page shows what the function returns.

### An observer looks at the end {#observer}

The `<div>` after the list has a [ref](/docs/guide/element-refs). In `onMount` an `IntersectionObserver` watches it, with a margin of 100 pixels, so the request leaves before the end is in view. Its `root` is the box that scrolls. Leave that out when the page itself scrolls.

An observer reports a change, and only a change. If twelve rows do not fill the box, the end is still in view after they came, and nothing would happen. The effect starts watching again after each load, which makes the observer report once more.

### A failure stops it {#failure}

`next()` does nothing while a load is running or has failed. Without that test the end is still in view, and a server in trouble gets a request each time somebody scrolls. The visitor decides: "Try again" is `log.reload()`, and the rows are kept.

This list reads `log()?.entries` and not `when(log, …)`. A page that fails after `wanted` was written is a new question that failed, and `when()` would show `failed` in place of the rows you have.

## Variations {#variations}

### A button in place of the observer {#load-more}

Put `<button @click=${next}>Show more</button>` at the end and leave the observer out. People can then reach the footer of the page, which an endless list pushes away each time. For a shop or an archive this is often the better choice.

### New rows at the top {#new-on-top}

What arrives while someone reads should not move what they read. Count it, and offer it: "3 new entries", with a button that shows them. [Live data](/docs/recipes/live-data) has the connection.

## Pitfalls {#pitfalls}

**Do not collect the rows in an action.** Two of them in flight can add their pages in the wrong order. When the app starts the first one itself, the build stops you:

<Example id="thane436" />

**The list starts over with another filter.** When the function also reads a filter, empty `kept` and set `wanted` to 1 in the handler that changes it. Otherwise the new filter is shown the old pages.

**A page number slips when rows are added.** If the server puts a new entry in front, page 2 begins with a row you have. Ask for "older than this id" where you can.

**Ten thousand rows are ten thousand elements.** Thane does not hide the ones out of view. [Large lists](/docs/recipes/large-lists) says when that begins to count, and what helps.

## Accessibility {#accessibility}

The box has a name and `tabindex="0"`, so it can be scrolled with the arrow keys. The number of entries is a `role="status"`, which tells a screen reader that more has come. Going back from a detail page should lead to the same place: [Scroll restoration](/docs/recipes/scroll-restoration) shows what that takes with rows that load.
