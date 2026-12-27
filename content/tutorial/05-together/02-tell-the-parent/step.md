---
title: Tell the parent
description: Add as many packets as the card says, from a button inside the card.
learned: "A child tells its parent something by calling a function it was given as a prop."
open: tea-card.component.ts
---

Choose three packets, press "Add to basket", and the basket says one. The button is in the list, and the number is in
the card. The button should be in the card as well, and the card should say how many.

A prop can be a function. The card asks for one:

```ts unchecked="a part of the answer"
defineComponent<{ tea: Tea; onAdd: (packets: number) => void }>(({ props }) => {
```

```ts unchecked="a part of the answer"
const add = () => {
  props.onAdd(packets());
  packets(1);
};
```

Move the `when()` into the card, with the line and the two buttons for the packets in its first branch: nobody chooses
packets of a tea that is sold out. The row becomes one call, and it is the app that decides what adding means:

```ts unchecked="a part of the answer"
TeaCard({ tea, onAdd: (packets) => basket(basket() + packets) })
```

Add three packets of Keemun. The basket goes up by three, and the card is back at one.
