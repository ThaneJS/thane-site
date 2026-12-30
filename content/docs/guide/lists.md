---
title: Lists
description: Show an array with repeat(). Why a list needs a key, what to show when it is empty, lists in lists, and rows that change by themselves.
group: Templates
order: 120
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE404, THANE007, THANE010, THANE011]
comingFrom:
  react: "`items.map(…)` with a `key` on the element. The key moves into the options of `repeat()`."
  vue: "`v-for` with a `:key`. `repeat()` also has a template for the empty list."
  svelte: "`{#each items as item (item.id)}`, with `{:else}` as the option `empty`."
  solid: "`<For>`, which goes by the object. `repeat()` goes by the key that you name."
  angular: "`@for (item of items(); track item.id)`, with `@empty` as the option `empty`. It was `*ngFor` before."
do:
  - "Name the key: `{ key: 'id' }`."
  - "Give each row exactly one element."
  - "Change the list by writing a new array."
  - "Filter and sort in a `computed()`, and show that."
dont:
  - "Build rows with `.map()`."
  - "Leave the key out when rows move, are removed or hold a field."
  - "Use the position as the key."
  - "Put a `when()` alone in a row. Filter the list."
related: [/docs/guide/signals, /docs/guide/components, /docs/reference/repeat, /docs/recipes/large-lists, /docs/recipes/pagination]
---

`repeat()` turns an array into elements, one for each item, and keeps the two in step. You change the array. It works out which rows are new, which have moved and which are gone, and leaves the rest alone.

<Example id="lists-reading-list" />

Add a book, move one to the front, finish them all. Each button writes a new array and knows nothing about rows.

## The three parts {#the-parts}

`repeat(books(), (book, index) => …, { key: 'id', empty: … })` takes the array, the row and the options.

**The row** is a function written in place. Its parameter is the item, with its type, and the second one is the position. It gives back a template with one element, or a component.

**The key** is the name of the property that identifies an item. When no property does so by itself, a function can: `key: (seat) => seat.row + seat.number`.

**`empty`** is what shows while there are no items. It is one element without any `${…}`. For an empty list with a button in it, put a [`when()`](/docs/guide/conditionals) around the list.

The options and the key are optional, and leaving out the key is seldom right.

## Why a key {#keys}

A row can hold more than its item does: what was typed into it, the focus, an open menu. The key ties all that to the item. Without one, rows are tied to their position. Write a note beside Amara and turn the list round, before and after:

<Example id="lists-keys" />

Without the key the names change places and the note stays where it was, now beside someone else. With it, the row itself moves.

A key has to be a text or a number, and different for each item. A development build reports two items with the same one. Do not use the position, which is what you get without a key anyway.

For a list that never changes, such as the items of a menu, a key makes no difference.

## Lists in lists {#nested}

A row can hold another list, which reads the item of the outer one:

<Example id="lists-programme" />

Both lists come from one `computed()`. Tick the box, and both stages stay where they are. The Quay keeps one concert, and the Chapel shows the line for an empty list.

## Rows that change by themselves {#item-signals}

Changing one item means a new array, and `repeat()` then compares the rows. That is quick, and right for most lists. When single items of a long list change many times a second, as prices do, make each item a signal:

<Example id="lists-auction-lots" />

A bid writes the signal of one lot. The list is not looked at, and one text on the page changes. [Large lists](/docs/recipes/large-lists) says when that is worth it.

## Rows that are components {#rows-that-are-components}

A row can be a component: `repeat(books(), (book) => BookRow({ book }), { key: 'id' })`. Each row is then a `<book-row>`, one below the other, and a parent's styles reach it by that name.

There is one thing to know. When `book` is replaced by a new object with the same key, `BookRow` is mounted again, and starts over.

If the row holds state of its own, such as an open editor, give it something that stays the same:

- the parts it shows, `BookRow({ title: book.title })`, which mounts it again only when the title differs
- the item's signal, if each item is one, which never mounts it again

An array or an object that is made in the props, as in `BookRow({ title: book.title, tags: [] })`, is another value each time. Declare it outside the row, or it mounts the row again after all.

## Common mistakes {#common-mistakes}

`.map()` is how a list is made in JSX. The build asks for `repeat()`, and prints it:

<Example id="lists-map" />

A row is moved and removed by its one element, so a pair of elements needs a wrapper. HTML allows a `<div>` in a `<dl>` for this very case:

<Example id="lists-two-elements" />

A third mistake is quiet in other frameworks: `books().push(book)` changes the array and tells nobody. [Signals](/docs/guide/signals#lists-and-objects) shows what to write.

## Limits {#limits}

- **The row is written in the call.** A function that is passed by its name is refused, and so is taking the item apart in the parameter, `({ title }) => …`.
- **A ref cannot stand in a row**, as there would be one ref for many elements. Make the row [a component](/docs/guide/element-refs), which has a ref of its own.
- **All rows are on the page.** There is no list that draws only what is in view. [Large lists](/docs/recipes/large-lists) shows what a browser can do about that.
- **A row leaves at once,** without a chance to fade.
