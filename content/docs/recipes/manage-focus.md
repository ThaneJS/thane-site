---
title: Manage focus
heading: Manage the focus in Thane
description: Decide where the keyboard goes when a row is deleted, when a part of the page appears, and when the route changes.
group: Accessibility
order: 1400
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [autofocus, keyboard, route change, tabindex, activeElement]
comingFrom:
  react: "`useRef` with `ref.current.focus()` in an event handler, or in `useLayoutEffect` once the element is there."
  vue: "A template `ref`, and `nextTick()` before `.focus()`."
  svelte: "`bind:this`, and `await tick()` before `.focus()`."
  solid: "A `ref` variable, with `.focus()` in `onMount` or in the handler."
  angular: "`viewChild()` with `nativeElement.focus()` in `afterNextRender()`, or `FocusMonitor` of the CDK."
related: [/docs/recipes/trap-focus, /docs/recipes/keyboard-patterns, /docs/recipes/announce-changes, /docs/guide/element-refs]
---

When the element that has the focus is removed, the browser drops the focus on `<body>`. The next Tab starts at the top of the page. Return a book here with the Enter key, and press Enter again.

<Example id="manage-focus" />

## How it works {#how-it-works}

**Find the next place while the old one exists.** `giveBack` starts from the pressed button, goes up to its row, and takes the button of the row after it. If there is none, it takes the row before. After the write this row is gone, and so are its neighbours as seen from it.

**Then write, then focus.** The list on the page has changed by the time `loans(…)` returns, so `.focus()` can stand on the next line.

**Have somewhere to go at the end.** After the last book there is no button left. The heading takes the focus: `tabindex="-1"` lets a script focus it, and keeps it out of the Tab order.

## Variations {#variations}

### When the page changes {#when-the-page-changes}

Following a link in a Thane app replaces the page inside `<router-outlet>`, and leaves the focus alone. If the link was in the old page, it is lost. If it was in the menu, a screen reader says nothing at all. A heading that focuses itself settles both:

<Example id="manage-focus-after-navigation" />

`onMount` runs when the page is on screen. The first page of a visit is skipped, because there the browser and the screen reader have a start of their own. `preventScroll` leaves the scroll position to the router, which [restores it](/docs/recipes/scroll-restoration) when somebody goes back.

### When something appears {#when-something-appears}

Clicking "Rename" replaces a title by a field. In the handler, write the signal that shows the field, and call `field.el.select()` on the next line. For a component that is always wanted for typing, such as a search panel, do it in its `onMount`.

### Put it back after a move {#after-a-move}

A row that changes places in a keyed list is the same element, and moving an element makes the browser forget its focus. [Announce changes](/docs/recipes/announce-changes) has a list with such buttons, and one line that returns it.

## Pitfalls {#pitfalls}

- **Moving the focus without being asked.** A result that arrives, a field that turns valid, a message: none of them is a reason. Announce those, and leave people where they are.
- **`outline: none` on the heading.** Without the ring, sighted people who use the keyboard do not know where they are. Style it with `:focus-visible` if it is in the way.
- **A ref inside a row.** `repeat()` makes many rows and a ref holds one element, so Thane refuses it. Start from `event.target`, as here, or give the row a component of its own.
- **`autofocus` counts once.** The browser honours it for one element per page load. A field that Thane adds after that does not get the focus, so call `.focus()`.

## Accessibility {#accessibility}

The buttons say "Return Middlemarch" and not "Return" three times, through `aria-label`. The heading carries the number of books that are left. When it gets the focus after the last one, "Borrowed books: 0" is what is read, and that is the answer to what happened.
