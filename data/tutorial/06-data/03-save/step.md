---
title: Place the order
description: Send the basket away, and show what the server says when it will not have it.
learned: "An `action()` saves a change. It knows whether it is running, `pending()`, and what went wrong, `error()`."
open: components/App.ts
startFails: THANE421
---

The warehouse answers again, and it takes orders. The store has an `action()` for that: it sends the basket, keeps the
number that comes back in `receipt`, and empties the basket. The button is on the page.

The build is not content, and it points at the action in the store. An order can be refused, and nobody would hear why.
The place to say it is the page, below the button:

```ts unchecked="a part of the answer"
${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
```

A second press while the first order is on its way would send it twice, so the button waits:

```ts unchecked="a part of the answer"
<button disabled=${order.pending()} @click=${order()}>Place the order</button>
```

The warehouse packs ten packets a day. Order twelve and read what it says: the basket is as it was, because the line
that empties it was never reached. Then order two.
