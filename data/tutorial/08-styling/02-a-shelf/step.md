---
title: A shelf for the cards
description: The page lays its cards out in a grid, and one of its rules matches nothing. Find out why.
learned: "A parent styles a child by the name of its element, `tea-card { … }`, and the child styles itself by `:host`."
open: pages/Teas.ts
startFails: THANE438
---

The page of the teas has styles too, and its list is a grid. Dong Ding is sold out, so its card has less in it, and its
frame ends higher than the others in its row. Someone tried to mend that:

```ts unchecked="the mistake of this step"
.tea-card {
  height: 100%;
}
```

This time the build warns and the page still shows. A class of that name is on nothing here. The component is an
element, `<tea-card>`, and that is what the page has to write.

Take the dot away, and all the frames of a row end together.

Who styles what? The card decides how it looks, and the page where it stands and how much room it gets. That way the
same card fits on a page you have not thought of yet.
