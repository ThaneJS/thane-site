---
title: Show every tea
description: Turn a list written by hand into one that comes from the data.
learned: "`repeat(teas, (tea) => …)` shows a template for each item of an array."
open: components/App.ts
---

The shop has its range: six teas, in `stores/Teas.ts`. The list on the page knows three of them, because someone typed it.

Replace the three `<li>` by one call. It takes the array, and a function that gives the row of one tea:

```ts unchecked="a part of the answer"
<ul>
  ${repeat(teas, (tea) => html`<li>${tea.name}, ${formatPrice(tea.price)}</li>`)}
</ul>
```

Import `repeat` from `thane`, `teas` from `../stores/Teas.js` and `formatPrice` from `../services/FormatPrice.js`. Six rows appear.

A row is one element, here the `<li>`. If you know another framework, try `teas.map(…)` as well: the build refuses it,
and prints the `repeat()` to write.
