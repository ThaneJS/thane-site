---
title: A basket for the whole shop
description: Move the basket out of the app and into a file that every component can import.
learned: "A store is a module with signals and the functions that change them. Whoever imports it shares them."
open: components/App.ts
---

Soon the basket is needed in the header, on a page of its own and in every card. Handing it down through all of them is
a chore, and signals do not ask for it: they work outside a component too.

`stores/Basket.ts` is there. Read it: `lines` says which tea and how many packets, `count` is worked out from it, and
`addToBasket()` puts a line at the end. There is no class to make and nothing to register.

- In the card, `props.onAdd(packets())` becomes `addToBasket(props.tea.id, packets())`. The prop `onAdd` can go.
- In the app, `basket()` becomes `count()`, and "Empty it" writes `lines([])`. The signal `basket` can go.

It all works as before, and the app no longer carries messages between the cards and the basket.

When is a prop still right? When the child should not know what happens, as with a button that three pages use.
