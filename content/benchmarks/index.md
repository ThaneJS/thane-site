---
title: Benchmarks
heading: Every figure, and how it was measured
description: "Speed, size, the cost of an agent's work, and what the build refuses. Each benchmark of Thane with its method, its raw data and its date."
layout: article
kind: page
related: [/compare, /docs/concepts/what-ships]
---

Each figure on this site is a record with a source and a date. Here is where each comes from, what it does not show, and where Thane comes out worse.

<BenchmarkCards />

## The defect benchmark {#defects}

[Defects that coding agents leave behind](/benchmarks/defects) has no headline figure, because it does not rank the frameworks it compares. It has every set of sessions, with what each found wrong in Thane.

## The raw data {#data}

[`/data/index.json`](/data/index.json) lists every set of records. Each is there as JSON and as CSV, with its run, its source and the number of samples. You may use them for anything.

## Rules for these pages {#rules}

- A page names a record and never types a number, so a figure changes here when its data does.
- Each figure names its run and its date. When a newer official run exists, the figure is out of date and is replaced.
- Earlier runs stay on the page, the worse ones too.
- Other frameworks are measured as their own docs say to build them. Where someone else has measured, their figures are used and not ours.
