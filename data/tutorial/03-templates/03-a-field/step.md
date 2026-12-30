---
title: A field and its signal
description: Add the search field, and see each letter arrive.
learned: "`bind:value=${search}` ties a field to a signal: typing writes the signal, and writing the signal changes the field."
open: components/App.ts
---

The next chapter fills the shop with teas, and then a customer has to find one. Give `App` a field for that. It needs a
signal, so write its function with a body and a `return`, as the card has:

```ts unchecked="a part of the answer"
const search = signal('');
```

```ts unchecked="a part of the answer"
<label for="search">Find a tea</label>
<input id="search" bind:value=${search} />
<p>You are looking for: ${search()}</p>
```

This is the one place where a signal goes in without its call. The field has to write the signal too, so it needs the
signal itself. Try `bind:value=${search()}` to see what the build says to a text.

Type "sencha" and the line below follows with every letter.
