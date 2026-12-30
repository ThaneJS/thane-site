---
title: Names and prices in the basket
description: Make rows with names and prices out of the ids in the basket, and add them up.
learned: "A `computed()` can join two stores. Each fact stays in one place, and what combines them is worked out."
open: stores/Basket.ts
---

The basket page says "2 × assam", because an id is all a line has. That was on purpose. A price that is copied into the
basket is saved with it, and is wrong on the day the price changes.

The names are in `teas`, so look them up where both are needed. In the store:

```ts unchecked="a part of the answer"
export const rows = computed(() =>
  lines().flatMap(({ id, packets }) => {
    const tea = teas()?.find((one) => one.id === id);
    return tea ? [{ id, name: tea.name, packets, price: tea.price * packets }] : [];
  }),
);
export const total = computed(() => rows().reduce((sum, row) => sum + row.price, 0));
```

A tea that is no longer sold gives no row, which is what the `flatMap()` is for.

On the page, a table takes the place of the list. The names have to be loaded first, so it stands in a
`when(teas, …)`, with the same two texts as on the page of the teas. Under it goes the total.

Put two Assam and one Sencha in, and it says £28.50. Reload on the basket page: the header knows the count at once, and
the table follows when the teas are there.
