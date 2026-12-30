---
title: Find a tea
description: Let the search field decide what the list shows, and say so when it shows nothing.
learned: "A list that is filtered is a `computed()` of the whole one. What to show for no rows is the `empty` option."
open: components/App.ts
---

The field and the list are on the same page and do not know each other. The boxes have done their work and are gone.

First the teas whose name has the text in it, and then their order, each a sum of its own:

```ts unchecked="a part of the answer"
const found = computed(() => teas.filter((tea) => tea.name.toLowerCase().includes(search().trim().toLowerCase())));
const shown = computed(() => (cheapestFirst() ? found().toSorted((a, b) => a.price - b.price) : found()));
```

The array of the shop never changes. You describe the part of it that shows, and typing a letter works it out again.

Search for "coffee" and the list is empty, which looks like a fault. Give `repeat()` something to say, beside the key:

```ts unchecked="a part of the answer"
{ key: 'id', empty: html`<li>We have no tea of that name.</li>` }
```

The line "You are looking for" can go now.
