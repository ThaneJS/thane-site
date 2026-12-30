---
title: repeat
heading: repeat()
description: Shows one row for each item of a list, and moves, adds and removes only the rows that changed. With a key, a row stays with its item.
group: API of thane
order: 155
since: 0.2.0
checked: 2026-12-27
errors: [THANE007, THANE010, THANE011, THANE404]
related:
  - /docs/guide/lists
  - /docs/recipes/large-lists
  - /docs/reference/when
  - /docs/reference/signal
  - /docs/reference/rules-conditionals-and-lists
---

<Signature of="repeat" />

A list on a page is an array and a row, and `repeat()` takes both. When the array changes, it makes, moves, updates or removes the rows that this is about, and does not touch the others.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `items` | `T[]` | The list: `trains()`, `props.dishes`, or a constant |
| `row` | `(item: T, index: number) => Fragment` | An arrow function, written in the call. It returns one element, or one component's call |
| `key` | A property's name, or `(item, index) => string \| number` | What an item is recognised by when the list changes |
| `empty` | A template | One element without values, shown while the list has no items |

`key` and `empty` are the members of the third argument, and both may be left out.

## Returns {#returns}

A `Fragment`, for a place between tags.

## Example {#example}

<Example id="api-repeat" />

The first row leaves and the rest stay, with one text changed in each: `index` is the position now, not the one at the start.

## Usage {#usage}

### Rows that keep what was typed {#a-key}

Without a `key`, the first row shows the first item, whichever that is. Its texts are right, and whatever else the row holds stays where it was. Write a note beside Ben, then let the first guest leave:

<Example id="api-repeat-key" />

### Items that change on their own {#signals-in-items}

If a value changes much more often than the list, keep it as a signal in the item. A vote here updates the text of its row and the total, and `repeat()` has nothing to do.

<Example id="api-repeat-signals" />

### A list in a list {#nested}

The inner row can use the item of the outer one. A list of plain texts has itself as its key.

<Example id="api-repeat-nested" />

## Caveats {#caveats}

- **Rows are compared by object.** An item with the same key that is a new object has its row updated. One that was changed in place looks the same, and nothing happens: write `{ ...item, done: true }`.
- **A key belongs to one item.** Two items with the same one are an error in a development build, and in production one of their rows is lost track of. The index as a key is the same as no key.
- **A component in a row may be made again.** `TodoRow({ todo })` takes the item, so a new object under the same key destroys the old instance and its state. Pass a signal that the item holds, and the instance stays.
- **The row is one element.** To leave items out, filter the array and not the row.
- **A component as the row has its own element.** `TodoRow({ todo })` makes `<todo-row>`, which is a block until its `:host` says otherwise. Before 0.4.0 it stood in a `<div>`, and a component that is held in a value, as in `const Row = props.row`, still does.
- **Every row is on the page.** For very long lists see [large lists](/docs/recipes/large-lists).
- **In a handler, use `e.target`.** One listener on the list serves all rows, so `e.currentTarget` is the element around them.

## Common mistakes {#common-mistakes}

The build reads the row where it is written, and follows its parameters by name. An item that is taken apart in the parameter list has none:

<Example id="thane010" />

| Code | What was written | What to write |
| --- | --- | --- |
| `THANE007` | A row of two elements, or of a lone `when()` | One element around them |
| `THANE011` | An `empty` template with a `${…}` in it | A `when()` beside the list, which can show values |
| `THANE404` | `items().map(…)` that makes a template for each | `repeat(items(), …)` with the same function |
