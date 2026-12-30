---
title: Search the warehouse
description: Ask the server for each search, and never show an answer that comes too late.
learned: "An async `computed()` runs again when a signal it read changes, and drops the answer of the run before."
challenge: true
open: components/App.ts
---

The warehouse has far more teas than the page should load, so the server does the searching. `searchTeas(text, signal)`
gives the names that match. It is slow on purpose, and slowest for short texts.

- Show the names below the field, and "Searching…" while an answer is on its way, on every search.
- Say so when a search fails. The text "error" makes the server fail.

Then the test that catches most code written by hand: type `a`, and `ssam` right after it. The answer to `a` takes longer
than the one to `assam`, and it must not end up on the page.
