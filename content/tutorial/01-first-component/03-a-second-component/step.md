---
title: Make a component of it
description: Move the tea into a component of its own, and call it from the app.
learned: A template shows another component by calling it, `${TeaCard()}`, and the component stands in an element of its own name.
open: app.component.ts
---

The shop will show many teas, so the markup of one belongs in a place of its own. There is a second file now,
`tea-card.component.ts`, with a component that says nothing yet.

Move `const tea` and the whole `<article>` there. Then import the component in `app.component.ts` and call it where the
article was:

```ts unchecked="a part of the answer"
import { TeaCard } from './tea-card.component.js';
```

```ts unchecked="a part of the answer"
${TeaCard()}
```

A component is a function, and you call it like one. The import ends in `.js` although the file is a `.ts`: it names the
file the browser would load.

The page looks as it did. In the browser's inspector the article is now inside `<tea-card>`, an element named after the
component.
