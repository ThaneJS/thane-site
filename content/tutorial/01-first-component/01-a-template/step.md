---
title: Write a template
description: Give the shop its name, and a line of text under it.
learned: A component is a function that returns an html template, and the template is the HTML you know.
---

Over these chapters you build a small tea shop: a list of teas, a page for each, and a basket. It starts with one
component, `App`, and its template.

Call the shop Kettle Lane, and put a paragraph under the heading:

```ts unchecked="a part of the answer"
<h1>Kettle Lane</h1>
<p>Loose-leaf tea, packed on the day we send it.</p>
```

The result beside you follows as you type. Look at `main.ts` too: `mount(App)` is the line that puts the component on
the page, and it stays as it is for six chapters.
