---
title: Pounds or euros
description: Add a button that shows the total in the other currency.
learned: "One `computed()` may read several signals, and it follows each of them."
challenge: true
open: tea-card.component.ts
---

Half the orders come from France. Give the card a button that says "Show euros" while the total is in pounds, and "Show
pounds" while it is in euros. A pound is €1.17.

Text is chosen with JavaScript's own `condition ? 'one' : 'other'`, in a `${…}` or in a `computed()`. Only the total has
to change: the price of a packet may stay in pounds.

Try it in this order: three packets, then euros, then one packet more. It should say €39.78.
