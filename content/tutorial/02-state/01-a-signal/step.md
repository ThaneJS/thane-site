---
title: Let a value change
description: Count the packets a customer wants, and add one at each press of a button.
learned: "A signal holds a value that changes: `packets()` reads it, `packets(3)` writes it, and the page follows."
open: tea-card.component.ts
---

The page has not moved so far. A value that changes while the page is open is a `signal()`, and the card gets its first
one: how many packets?

The arrow function of the component needs a body now, because there is something to do before the template:

```ts unchecked="a part of the answer"
export const TeaCard = defineComponent(() => {
  const packets = signal(1);
  return html`
    …
  `;
});
```

Import `signal` from `thane` with the rest. Then put these two lines at the end of the article:

```ts unchecked="a part of the answer"
<p>Packets: ${packets()}</p>
<button @click=${packets(packets() + 1)}>One more</button>
```

Look at the second one. Called with nothing, a signal gives its value; called with a value, it takes it. `@click` keeps
that call and makes it at each click.

Press the button twice. The function around the template ran once, when the card was placed, and does not run again: the
number changed and nothing else did.
