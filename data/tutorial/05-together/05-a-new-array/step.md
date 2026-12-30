---
title: Write a new list, not into the old one
description: Raise the packets of a tea that is in the basket already, in a way the page can see.
learned: "A signal notices another value, not a change inside the one it has. So write a new array, with a new object for what changed."
open: stores/Basket.ts
startFails: THANE434
---

The app lists the lines of the basket now, and adding Assam twice should give one line and not two. `addToBasket()` looks
for the line and raises its number:

```ts unchecked="the mistake of this step"
if (line) line.packets += packets;
```

In plain JavaScript that works. Here the array in `lines` would be the same array as before, so nobody hears of it, and
the page goes on showing the old number. The build stops at that line and says so.

Write what the basket looks like afterwards. `map()` gives a new array, and the line in question becomes a new object:

```ts unchecked="a part of the answer"
lines().map((line) => (line.id === id ? { ...line, packets: line.packets + packets } : line))
```

Add Assam twice, then Sencha: two lines, and the first one says two.
