---
title: A card for any tea
description: Give the card its tea from outside, and use it for each row of the list.
learned: "What a component needs is the type in `defineComponent<…>`. It reads `props.tea` where it shows it."
open: components/TeaCard.ts
---

The card knows one tea, and it is always Assam. Take its `const tea` out, and say in the type what the card has to be
given:

```ts unchecked="a part of the answer"
export const TeaCard = defineComponent<{ tea: Tea }>(({ props }) => {
```

`Tea` comes from the store, as a type: `import type { Tea } from '../stores/Teas.js'`. Every `tea` in the card becomes
`props.tea`. Read it there, in the template or in a `computed()`, and not into a `const` at the top: a `const` would
keep the tea it saw first.

The build now points at `App`, which places a card without a tea. Take that card out, and let each row have one:

```ts unchecked="a part of the answer"
${TeaCard({ tea })} ${when(tea.stock > 0, …)}
```

Six cards, each with a count of its own. Choose three packets of Sencha and sort by price: the three move with the
Sencha, because the row has its key.
