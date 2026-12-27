---
title: Almost gone
description: Let a card show how much of its tea is left, by a class and a line of text.
learned: "`class:name=${…}` says when, and the component's stylesheet says how it looks."
challenge: true
open: tea-card.component.ts
---

A sold-out tea looks like any other until you read its card. Two things should show at a glance:

- The name of a tea without stock is pale and struck through.
- A tea with fewer than ten packets left says how many there are, such as "Only 5 left", in the colour `var(--bad)`.

Put the condition of the first in a `class:` in the template, and its look in the styles. Sencha and Keemun should say
"Only 5 left" and "Only 8 left". Dong Ding, with none, says "Sold out" and no more than that.
