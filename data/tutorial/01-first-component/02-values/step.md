---
title: Put a value in it
description: Show a tea whose name, origin and price come from an object.
learned: "`${…}` puts the value of any JavaScript expression into a template."
---

A shop sells something, so give it a tea. This goes above the component:

```ts unchecked="a part of the answer"
const tea = { name: 'Assam', origin: 'India', price: 850 };
```

The price is in pence, because sums of whole numbers stay exact. Now show the tea under the paragraph, in an
`<article>` with an `<h2>`:

```ts unchecked="a part of the answer"
<article>
  <h2>${tea.name}</h2>
  <p>${tea.origin}, £${(tea.price / 100).toFixed(2)} a packet</p>
</article>
```

What stands between `${` and `}` is plain JavaScript, so the sum and the rounding can happen right there. Change `850`
to `900` and the page says £9.00.
