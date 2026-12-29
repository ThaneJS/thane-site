---
title: Listen for one key
description: Let the Escape key empty the search field.
learned: "Words after the event's name do the usual work of a handler: `@keydown.esc` is for one key, `@submit.prevent` stops the page from reloading."
open: components/App.ts
---

Whoever types wants to clear the field without reaching for the mouse. An element takes as many events as you like, so
this goes beside `bind:value`:

```ts unchecked="a part of the answer"
<input id="search" bind:value=${search} @keydown.esc=${search('')} />
```

`.esc` lets the expression run for that key and no other. Writing `''` to the signal empties the field as well, since the
two are tied together. Type something, press Escape, and both the field and the line are empty.

Now misspell it: `@keydown.ecs`. A browser would listen for an event of that name for ever and say nothing. The build
names the word, and the one you meant.
