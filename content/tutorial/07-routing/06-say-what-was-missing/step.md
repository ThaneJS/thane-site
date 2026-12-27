---
title: Say what was missing
description: Name the address on the page for addresses that lead nowhere.
learned: "The page of `notFound` is a page like the others: `definePage('notFound', ({ route }) => …)` knows what was asked for."
challenge: true
open: not-found.page.ts
---

The header has a link to a coffee, which this shop will never sell. Follow it: "There is no page here" is true, and not
much help to someone who mistyped an address.

Make the page say "There is nothing at /teas/coffee", with whatever address was asked for. A component has no `route`,
and a page has: its pattern is the name that the route table gives it.
