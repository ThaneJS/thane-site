---
title: Show it before it is saved
description: Count a customer's vote at once, and take it back when the server says no.
learned: "`optimistic()` shows the value a save is expected to give, and takes it away again when the save fails."
challenge: true
open: stores/Votes.ts
---

Customers vote for the tea of the month. It works, and it feels broken: the number moves a second and a half after the
press, because it waits for the save and then for the load.

The server will nearly always say yes, so show the vote before it has. An async `computed()` has `optimistic()` for that,
and it is called in the action, before the `await`. It takes a function from the number that shows to the one you expect:

```ts unchecked="a part of the answer"
votes.optimistic((shown) => shown + 1);
```

It loads the votes again when the save is done, so the action has no use for `votes.reload()` any more.

The server refuses each third vote. Press three times, slowly, and watch the third: up at once, and down again with the
reason.
