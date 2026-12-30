---
title: A page for each tea
description: Load the tea that the address names, before its page shows.
learned: "`definePage(pattern, load, setup)` is a page about one thing. The page shows when its load is done, and `null` means there is no such thing."
open: pages/Tea.ts
---

The names on the cards are links now, made by `href('/teas/:id', { id: props.tea.id })`. One route takes them all:
`:id` stands for whatever is in that place. The page has it as `route.params.id`, and so far shows only that. The text
about a tea has left its card, as a page has more room for it.

Give the page a load, between the pattern and the function you know:

```ts unchecked="a part of the answer"
({ params }, signal) => fetchTea(params.id, signal),
```

What it returns arrives in the function as `data`, a plain value and no signal. Show the name, the origin with the
price, and the text:

```ts unchecked="a part of the answer"
({ data }) => html`
  <h1>${data.name}</h1>
  …
```

A button is good here too: `addToBasket(data.id, 1)`, while `data.stock` is above zero.

Open a tea. The list stays for the moment the load takes, and then the page is there whole, with no "Loading" of its own
to write.

Now give the link in the card the id `'coffee'` and follow one. `fetchTea()` finds nothing and gives `null`, and the
page for addresses that lead nowhere shows. Put the id back.
