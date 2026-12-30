---
title: Ask the shopkeeper
description: Show what there is to say about the tea that was pressed, and a hint until then.
learned: "Given a function, `when()` hands it the value it tested, so the branch reads it knowing that it is there."
challenge: true
open: components/App.ts
---

Press a tea, and the shopkeeper tells you about it below the list: the name as a heading, and its `about` as a
paragraph. Until something is pressed, the place says "Press a tea to hear about it." Pressing the same tea again takes
the text away.

Keep the chosen tea in a signal that may be empty, `signal<Tea | undefined>(undefined)`. The first branch of `when()`
may be a function, `` (tea) => html`…` ``, and what it is given is the tea without the `undefined`.

The button of the chosen tea should be filled, and the others an outline.
