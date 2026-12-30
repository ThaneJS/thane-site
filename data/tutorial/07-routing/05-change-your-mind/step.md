---
title: Change your mind
description: Let a customer change the packets of a line, and take the line out.
learned: "One function that sets a value does for more, for fewer and for none. The page only says which."
open: stores/Basket.ts
---

What is in the basket has to come out again. Give the store one function for it:

```ts unchecked="a part of the answer"
export const setPackets = (id: string, packets: number) =>
  lines(
    lines()
      .map((line) => (line.id === id ? { ...line, packets } : line))
      .filter((line) => line.packets > 0),
  );
```

It says what the number should be, and not how much to add. A line that comes to zero leaves the basket.

In the table, the cell with the packets gets a button on each side, and a new cell at the end removes the line:

```ts unchecked="a part of the answer"
<button class="quiet" aria-label="One ${row.name} fewer" @click=${setPackets(row.id, row.packets - 1)}>−</button>
```

```ts unchecked="a part of the answer"
<button class="quiet" @click=${setPackets(row.id, 0)}>Remove</button>
```

The `aria-label` is there because "minus" says nothing about which tea. The new column needs a heading as well: an empty
`<td>` will do.

Press minus on a line of one packet. The row goes, and with it the last of its price in the total and in the header.
