---
title: Gift wrap
description: Tie a checkbox and a select to two signals, and count them into the price.
learned: "`bind:checked` ties a checkbox to a signal of true or false, and `bind:value` works on a select too."
challenge: true
open: gift-wrap.component.ts
---

Wrapping costs £2.50, and the customer chooses the ribbon. The markup is ready:

- Tie the checkbox to a signal with `bind:checked`, and the select to one with `bind:value`.
- The select is off until the box is ticked.
- The last line says "One packet of Assam: £8.50" without wrapping, and "One packet of Assam in a green ribbon: £11.00"
  with it.

Tick the box, choose green, and take the tick away again. The ribbon you chose should still be there when you tick it
once more.
