---
title: A class that comes and goes
description: Fold the description away behind a button that shows whether it is open.
learned: "`class:quiet=${…}` adds one class while its condition is true, and leaves the element's other classes alone."
open: tea-card.component.ts
---

The card says something about the tea now, and it says it all the time. Put a button before that paragraph, with a
signal to remember whether it is open:

```ts unchecked="a part of the answer"
const open = signal(false);
```

```ts unchecked="a part of the answer"
<button class:quiet=${!open()} aria-expanded=${open()} @click=${open(!open())}>About this tea</button>
<p hidden=${!open()}>${tea.about}</p>
```

`class:quiet` is one class with its own condition. The page's stylesheet draws a `quiet` button as an outline, so the
button is filled while the text shows.

`aria-expanded` tells a screen reader the same thing. It wants the words "true" and "false", and gets them.
