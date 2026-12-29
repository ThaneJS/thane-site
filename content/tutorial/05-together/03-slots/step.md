---
title: Hand over a piece of page
description: Write a message box whose title is a text and whose content is up to whoever uses it.
learned: "A prop of the type `Fragment` is a slot: the parent writes the markup, and the child says where it goes."
open: components/Message.ts
---

A shop has several things to say in the same way. The basket is empty, the teas did not load, there is no such page.
`components/Message.ts` has a box for them with a title. What stands under the title differs each time, buttons
included, so a text will not do.

```ts unchecked="a part of the answer"
defineComponent<{ title: string; body: Fragment }>(({ props }) => …
```

`Fragment` is the type of what `html` gives, and it is imported from `thane`. Put `${props.body}` below the heading.

Now the app can fill it. Replace the line "In your basket" by one of two messages:

```ts unchecked="a part of the answer"
${when(
  basket() === 0,
  Message({ title: 'Your basket is empty', body: html`<p>Add a tea, and it shows up here.</p>` }),
  Message({
    title: 'Your basket',
    body: html`
      <p>Packets: ${basket()}</p>
      <button class="quiet" @click=${basket(0)}>Empty it</button>
    `,
  }),
)}
```

The markup is written in the app, so it reads the app's signals. `Message` knows nothing of baskets, and the button in
it works all the same.
