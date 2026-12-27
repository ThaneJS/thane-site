---
title: How many cups?
description: Tell the customer how much tea it is, and how many cups it makes.
learned: "A `computed()` can read another one. Each says its own sum once, and they stay in step."
challenge: true
open: tea-card.component.ts
---

A packet holds 100 g, and a cup takes 2.5 g. Add a line under the total that reads like this for three packets:

> 300 g, enough for 120 cups

Work the cups out from the grams, and not from the packets a second time. Then change `packets` to start at 2 and see
that the line is right before anyone has pressed anything.
