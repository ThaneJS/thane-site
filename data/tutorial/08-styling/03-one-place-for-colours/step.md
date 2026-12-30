---
title: One place for the colours
description: Give the shop its own colours in one file, and use them by name everywhere.
learned: "`registerGlobalStyles()` is for what the whole page shares. A CSS variable set there reaches every component."
open: main.ts
---

The header and the basket have styles now, and the same green is written out in three files. The day it changes, one of
them is forgotten.

`theme.css` has the colours by name, on `:root`. Nothing uses it yet. A `.css` file is imported like a module and
arrives as text, so `main.ts` can hand it to the page before it mounts the shop:

```ts unchecked="a part of the answer"
import theme from './theme.css';

registerGlobalStyles(theme);
```

At once the buttons turn green: the page's own stylesheet takes their colour from `--accent`, and the theme sets that.

Then use the names. In the card, the shell and the basket page, `light-dark(#cfdcd4, #2d4739)` becomes `var(--edge)`,
and the green `light-dark(#1f6b45, #7ed4a6)` becomes `var(--leaf)`. The styles of a component stay inside it, and
variables come in from outside, so a component can follow a theme it knows nothing of.

Try a shop for coffee: set `--leaf` to `light-dark(#7a4a21, #e0b48a)` and `--accent` to `#7a4a21`.
