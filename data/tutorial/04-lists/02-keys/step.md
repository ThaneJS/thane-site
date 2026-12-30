---
title: Tell the rows apart
description: See a tick end up beside the wrong tea, and give the rows a key.
learned: "A `key` says which item a row belongs to, so a row that moves takes what is in it along."
open: components/App.ts
---

Two things are new: a box to tick for each tea you have tasted, and a button that sorts the list by price.

Tick Assam, at the top. Then press "Cheapest first". Rooibos is at the top now, and Rooibos has the tick.

Without a key, a row belongs to its place in the list. Thane kept the first row where it was and wrote another name into
it, and the tick stayed because it is the browser's own and in nobody's data. Say what a row belongs to instead, as the
third argument:

```ts unchecked="a part of the answer"
{ key: 'id' }
```

It is the name of a property whose value no two teas share. Tick Assam and sort again: the row moves, and the tick with
it.
