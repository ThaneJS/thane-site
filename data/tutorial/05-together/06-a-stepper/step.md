---
title: A stepper of its own
description: Take the two buttons for the packets out of the card, into a component that any count can use.
learned: "A child that has to write its parent's value is given the signal itself, as a prop of the type `Signal<number>`."
challenge: true
open: components/Stepper.ts
---

"One fewer" and "One more" are wanted in other places soon. Move them to `Stepper`, and have the card call it as
`Stepper({ value: packets })`.

There are no brackets after `packets` there, on purpose. With them the stepper would get a number to look at; without
them it gets the signal, and may write it. Its type is `Signal<number>`, imported as a type from `thane`.

You are done when the card has no `packets(packets() + 1)` in it any more, and its total still follows the buttons.
