---
title: By where it grows
description: Show the teas under a heading for each country, with one list inside another.
learned: "A row can hold a `repeat()` of its own, which reads the row's item like any other variable."
challenge: true
open: components/App.ts
---

The printed catalogue sorts the teas by country, and the page should do the same. Give each country a heading, in the
order of the alphabet, with a list of its teas under it.

There are eight teas in this project, from five countries. Two of the countries have more than one.

A hint: the countries without their repeats are `[...new Set(teas.map((tea) => tea.origin))]`. Each country is a row,
and its teas are the ones with that `origin`. Remember that a row is one element.
