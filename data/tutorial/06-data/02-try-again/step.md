---
title: Let them try again
description: The first request fails now. Say why, and offer a second try.
learned: "`teas.error()` is what went wrong, and `teas.reload()` asks again."
open: components/App.ts
---

`services/Api.ts` has a bad day: the first request fails, and the page says so. Then it is stuck, and the only way out is to load
the whole page again.

You have a box for this. Put a `Message` in the place of the paragraph, with the reason and a button in its body:

```ts unchecked="a part of the answer"
failed: Message({
  title: 'The teas did not load',
  body: html`
    <p role="alert">${teas.error()?.message}</p>
    <button @click=${teas.reload()}>Try again</button>
  `,
}),
```

`teas.error()` holds what the function threw, and `undefined` while nothing is wrong, which is why it has the `?.`.

Press "Try again". The page goes back to "Fetching the teas…" by itself, and this time the teas come.
