---
title: Switch a button off
description: Let the customer take a packet away again, but not the last one.
learned: "An attribute takes a value like text does. `disabled`, `checked` and `hidden` take true or false."
open: tea-card.component.ts
---

"Back to one" is a blunt tool. Replace it with a button that takes one packet away, and put it before the other:

```ts unchecked="a part of the answer"
<button disabled=${packets() === 1} @click=${packets(packets() - 1)}>One fewer</button>
```

There are no quotes around `${…}`: the whole value of the attribute is the expression. HTML switches a button off when
the word `disabled` is there at all. Here it takes a condition, and the build refuses a text in its place.

Go up to three and back down. At one, the button goes grey, and it comes back with the second packet.
