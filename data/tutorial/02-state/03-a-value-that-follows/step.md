---
title: A value that follows
description: Show the price of all the packets, and keep it right when the count changes.
learned: "What can be worked out from a signal is a `computed()`. It is never written, so it cannot be out of date."
open: components/TeaCard.ts
startFails: THANE417
---

The card has a total now, and the build does not want it:

```ts unchecked="the mistake of this step"
const total = packets() * tea.price;
```

Remember that this function runs once. `packets()` was 1 when it did, so `total` is 850 for as long as the card is on
the page. Left alone, it is a bug you find by clicking.

Say how the total is worked out, and leave it to Thane when:

```ts unchecked="a part of the answer"
const total = computed(() => packets() * tea.price);
```

A `computed()` is read like a signal, so the template needs `total()`. Press "One more" and watch both numbers move.

`services/FormatPrice.ts` is new as well. The card shows two prices now, so the sum with the pence became a function: a plain
one, with nothing of Thane in it.
