---
title: Names for the outside
description: Give each page the title that a tab, a bookmark and a search engine show.
learned: "A route's `meta` is the head of its page, and `setMeta()` sets it from the data that the page loaded."
open: routes.ts
---

Seen from outside, a page is its title and a line of text. Ours have neither. The route table has a place for both, first
for the whole site, as a second argument after the routes:

```ts unchecked="a part of the answer"
{
  meta: {
    siteUrl: 'https://kettle-lane.example',
    title: 'Kettle Lane',
    titleTemplate: '%s | Kettle Lane',
    description: 'Loose-leaf tea, packed on the day we send it.',
  },
},
```

Then for a page of its own, `meta: { title: 'Your basket' }` goes beside its `component`. The template makes "Your basket |
Kettle Lane" of it.

The page of a tea knows its title when the tea is loaded. In `pages/Tea.ts`, the function that gets `data` can say it before
it returns the template:

```ts unchecked="a part of the answer"
setMeta({ title: data.name, description: data.about });
```

The result here has no tab to show a title in. At home, open Assam and look at the tab. A production build also writes a
file for each address without a parameter, and puts the head of that page in it. So a link in a chat has a title and a
text.
