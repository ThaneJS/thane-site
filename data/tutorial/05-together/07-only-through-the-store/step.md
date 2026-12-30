---
title: Only through the store
description: Let everyone read the basket, and nobody but the store write it.
learned: "Exported as a `ReadonlySignal`, a signal can be read and followed anywhere, and written only where it was made."
challenge: true
open: stores/Basket.ts
---

Any file that imports `lines` can write `lines([])`, and one does. In a year, somebody will ask who emptied the basket,
and search the whole project for the answer.

- Keep the signal to the store, and export it under the name `lines` with the type `ReadonlySignal<Line[]>`.
- Give the store an `emptyBasket()`, and use it for the button in the app.

To see that it holds, put `lines([])` back into the app for a moment. It has to be a build error that names the line,
and not a basket that empties.
