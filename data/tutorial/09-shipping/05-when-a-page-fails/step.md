---
title: When a page fails
description: One tea makes its page fail. Give the shop a page that says so, and offers a way on.
learned: "The `error` route shows when a page or its load throws, and its page reads what was thrown from `route.error`."
challenge: true
open: routes.ts
---

Open Keemun. Its load throws, and the shop shows its header, its footer and nothing in between. A page that a visitor
cannot get, because the network is gone or a file was replaced, ends the same way.

`pages/Error.ts` has a page for it, and no route leads there.

- Give the route table an `error` beside `notFound`, with that page.
- Make the page say what went wrong. It is a `definePage('error', …)`, and `route.error` is whatever was thrown.
- While you are in the table: the thin bar at the top, which shows when a page takes its time, can have the colour of the
  shop with `loading: { color: 'var(--leaf)' }`.

The page needs a link back to the teas too. After Keemun has failed, every other tea still opens.
