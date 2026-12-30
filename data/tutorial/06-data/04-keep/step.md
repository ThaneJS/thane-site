---
title: Keep the basket
description: Write the basket to the browser's storage, and start from what is there.
learned: "An `effect()` runs now, and again when a signal that it read changes. It is for what happens outside the page."
open: stores/Basket.ts
---

Fill the basket, reload the result, and it is empty. The browser can remember it in `localStorage`, which holds text.

Two pieces go into the store. The first reads what was saved, and `lines` starts from it:

```ts unchecked="a part of the answer"
const saved = (): Line[] => {
  try {
    return JSON.parse(localStorage.getItem('basket') ?? '[]') as Line[];
  } catch {
    return [];
  }
};

export const lines = signal<Line[]>(saved());
```

The second writes it each time it changes. Nothing on the page depends on that, so it is no `computed()`. It is an
`effect()`, and it goes below `lines`:

```ts unchecked="a part of the answer"
effect(() => {
  const text = JSON.stringify(lines());
  try {
    localStorage.setItem('basket', text);
  } catch {
    // Without storage the shop still works, and forgets the basket
  }
});
```

Nobody calls it. It reads `lines()`, and that is how it knows when to run. Add two teas and reload: they are there.

The two `try` are for browsers that refuse storage, in a private window or in a frame. A shop should open there too.
