---
title: A search you can share
description: Keep the search in the address, so that going back and sending the link both find it again.
learned: "A route's `search` says which values its address can hold, and the page reads them, typed, from `route.search`."
challenge: true
open: pages/Teas.ts
---

Search for "sen", open Sencha, and press the new "Back" button. The search is gone, because it lived in a signal of a page
that had left.

- In `routes.ts`, give the route `/` a `search: { q: searchString('') }`. The helper comes from `thane/router`.
- A component does not see the address. Turn `TeasPage` into a `definePage('/', ({ route }) => …)`, and start the
  signal from `route.search.q`.
- The address should follow the field while someone types, without loading the page again. This is the effect for it:

```ts unchecked="a part of the answer"
effect(() => history.replaceState(history.state, '', href('/', { q: search() || undefined })));
```

Search, open a tea, go back: the text is in the field, and the list is short.
