---
title: Pagination
heading: Paginate a list in Thane
description: A signal for the page and an async computed that reads it. The old rows stay until the new ones are there, and fast clicks end on the right page.
group: Loaded data
order: 520
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [pager, page numbers, next previous, offset, cursor, keepPreviousData, table]
comingFrom:
  react: "`useState` for the page and `useQuery` with `placeholderData: keepPreviousData`."
  vue: "A `ref` for the page and `useFetch` or `useQuery` that watches it."
  svelte: "`$state` for the page with a `load` function or TanStack Query."
  solid: "`createResource(page, loadBooks)`, with `books.latest` for the old rows."
  angular: "`resource({ params: () => page(), loader })`, or a paginator of Angular Material."
related: [/docs/guide/loading-data, /docs/recipes/filters-in-the-url, /docs/recipes/infinite-list, /docs/guide/lists]
---

Seventeen books on four pages. Click **Next** twice, as fast as you can.

<Example id="pagination" />

You are on page 3. The request for page 2 was cancelled, and the rows of page 1 stayed until there was something better to show.

## How it works {#how-it-works}

### The page number is the question {#page-signal}

`books` calls `loadBooks(page(), signal)`. Because it reads `page()`, a click that writes `page` loads the next one. There is no `loadPage()` to call, and no way to change the number without the rows.

### The rows stay {#rows-stay}

`when(books, …)` keeps what it shows while the newer page loads. The list is paler for that time, through `class:old`. An empty list in between would make the page jump, and the button would move from under the pointer.

### The server says how many there are {#how-many}

Each answer has `pages` beside its `rows`, and `last()` reads it. The buttons stop at both ends.

### A failure has a way out {#failure}

`failed` shows when a page did not come, with a button that asks for it again. The number has changed by then, so **Previous** works as well.

## Variations {#variations}

### The page in the address {#in-the-address}

People send links and press Back. Give the route a [search parameter](/docs/guide/routing) with a default, and the pages are plain links:

<Example id="pagination-in-the-address" />

`searchNumber(1)` reads `?page=2` as a number. The page's load gets it, so there is no loading state to draw, and the old page stays until the new one is ready. A number that does not exist gives `null`, which shows the `notFound` route. [Filters in the URL](/docs/recipes/filters-in-the-url) has the same for more than one value.

### Start again when the filter changes {#reset}

Page 7 of another search is seldom what anyone wants. A [linked signal](/docs/guide/linked-state) goes back by itself: `const page = linked(() => { query(); return 1; })`. It is written by the buttons like any signal, and it is 1 again when `query` changes. Both changes arrive together, so there is one request.

### All the rows are here already {#in-memory}

With a few hundred rows in memory, the page is a slice: `computed(() => rows().slice((page() - 1) * 20, page() * 20))`. Nothing loads, and the rest of the recipe stays.

### A cursor in place of a number {#cursor}

Some servers answer with "the next ones start after this". Keep the cursors you have been given in an array, and let the page number be the index in it. **Next** is then possible as far as the answers go.

## Pitfalls {#pitfalls}

**Rows move while you turn the page.** If a book is added at the front, the last row of page 1 is also the first of page 2. A cursor does not have that problem. A number does, and for most lists nobody minds.

**Give the rows a key.** With `{ key: 'id' }` a row that is on both pages is kept, and the others are replaced.

**Keep the height.** The last page is shorter, and the buttons under it jump up. The example gives the rows a `min-height`.

## Accessibility {#accessibility}

The buttons are in a `<nav>` with a name, so they can be found in a list of landmarks. "Page 2 of 4" is a `role="status"` and is read out after a click. With links, `aria-current="page"` marks the present one. When **Next** is disabled on the last page, the focus was on it and is lost in some browsers. A button that stays enabled and says "last page" avoids that.
