---
title: One or the other
description: Sell what is in stock, and say that the rest is sold out.
learned: "`when(condition, one, other)` chooses between templates. A `? :` chooses between texts."
open: components/App.ts
startFails: THANE404
---

A count of the basket stands above the list now, and each row should have either a button or the words "Sold out". Whoever
wrote it used `? :`, as in a React component, and the build refuses that between two templates.

The message has the line to write, `when()` with the same three parts:

```ts unchecked="a part of the answer"
${when(tea.stock > 0, html`<button …>Add to basket</button>`, html`<em>Sold out</em>`)}
```

Why a function, when JavaScript has an operator? The build reads the template and never runs it. `when()` tells it that
these are two pieces of page, of which one is there at a time.

The words on the sorting button are texts, so their `? :` may stay. Add two teas, and see that Dong Ding cannot be
added.
