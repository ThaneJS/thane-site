---
title: Load the teas
description: Fetch the range instead of having it in the code, and show something until it is there.
learned: "`computed(async (signal) => …)` loads a value, and `when()` shows its three states: loading, there, failed."
open: stores/Teas.ts
---

A real shop asks a server for its range. There is none here, so `services/Api.ts` stands in for one: `fetchTeas()` answers after a
moment, as a server would.

Make `teas` a value that is loaded. It is a `computed()` with an `async` function:

```ts unchecked="a part of the answer"
export const teas = computed(async (signal) => fetchTeas(signal));
```

`signal` here is not one of ours. It is the browser's `AbortSignal`, which cancels a request that nobody waits for any
more.

In the app, `teas()` is `undefined` until the answer is in, so the search reads `(teas() ?? []).filter(…)`. Then give
the list to `when()`, together with `teas` itself, without its call:

```ts unchecked="a part of the answer"
${when(teas, html`<ul>…</ul>`, {
  loading: html`<p>Fetching the teas…</p>`,
  failed: html`<p role="alert">The teas did not load.</p>`,
})}
```

Leave `failed` out at first. The build asks for it: a page that says nothing when its data does not come is a page that
looks broken.
