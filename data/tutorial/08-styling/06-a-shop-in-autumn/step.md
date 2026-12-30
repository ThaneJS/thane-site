---
title: A shop in autumn
description: Repaint the whole shop from one button in the header, without touching a component below it.
learned: "A CSS variable can be set again on any element, and everything inside that element follows."
challenge: true
open: components/Shell.ts
---

In October the shop turns orange. Put a button "Autumn" in the header that switches this on and off. The frames of the
cards, the name of the shop, the links and the buttons should all change with it.

You need no change in the cards. They read `var(--edge)`, and do not ask who set it. An element around the whole template
with one class, `class:autumn`, is enough: in the shell's styles, that class gives `--leaf`, `--edge`, `--accent` and
`--accent-text` other values.

These go well together: `light-dark(#a8480f, #f0a56b)` for the leaf and the links, `light-dark(#ecd5c3, #5a3a26)` for the
edges, and `#a8480f` for the buttons.
