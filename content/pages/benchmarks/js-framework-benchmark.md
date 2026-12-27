---
title: Thane in js-framework-benchmark
description: "Nine operations on a table of rows, in 213 implementations. Thane's results in the official Chrome 158 run, with sizes and first paint."
layout: article
kind: benchmark
order: 10
keywords: [krausest, speed, performance, fastest, benchmark]
related: [/compare, /docs/concepts/how-the-compiler-works, /benchmarks/app-size]
---

[js-framework-benchmark](https://github.com/krausest/js-framework-benchmark) is the public speed test for UI frameworks. Each entry is the same app: a table whose rows are created, changed, swapped and removed. Its author runs all of them on one machine for each version of Chrome, and publishes the samples.

Thane 0.2.0 scores {js-framework-benchmark/score.thane}, where 1.00 is the fastest entry of all. The benchmark's vanilla JavaScript reference scores {js-framework-benchmark/score.vanilla-javascript}.

::chart speed

Thane is 4th of 213 keyed entries in this run. Ahead of it are two hand-written JavaScript references and one other framework. In the two runs before, it was 2nd. The places move from run to run, because the first entries are a few hundredths apart.

## Each operation {#operations}

The score is a weighted mean of these nine. Choose the frameworks above the charts.

::chart nine-operations

## Size and first paint {#size}

The benchmark also measures what a browser downloads for the app, and when it paints it first.

::chart download-size

::chart first-paint

## Side by side {#race}

The same medians as lanes, slowed down so that you can see them. It is a replay, and no framework runs in it.

::race

## Thane on your device {#device}

This does run, and it runs Thane alone. A fair comparison needs a quiet machine and many samples, which a page that you are reading does not have.

::device

## Method {#method}

- **The run** is the official one of Chrome 158, read on 26 December 2026. Each operation has 25 samples after some that warm up, and each figure is their median. Some operations run with the processor slowed down, so that they last long enough to measure.
- **The score** is worked out as the results page does it. For each operation, an entry's time is divided by the fastest keyed entry's. The nine quotients are averaged as a weighted geometric mean, with [the benchmark's own weights](https://github.com/krausest/js-framework-benchmark/blob/master/webdriver-ts-results/src/Common.ts).
- **The entries** are the keyed ones, in which a row stays with its data. For React it is the one with hooks, and for Angular the one with signals and without Zone.js.
- **The sizes** are compressed with Brotli, as the benchmark reports them.

## Run it yourself {#reproduce}

The benchmark is a repository with an entry for each framework. This runs two of them in your own Chrome:

```sh
git clone https://github.com/krausest/js-framework-benchmark
cd js-framework-benchmark
npm ci && npm run install-local
npm run rebuild-ci keyed/thane keyed/vanillajs
npm start &
npm run bench keyed/thane keyed/vanillajs
npm run results
```

Run nothing else meanwhile, and compare only figures from the same machine and session.

## What it does not show {#caveats}

- It is one table. An app spends its time in requests, layout and its own code as well, where frameworks differ less.
- The figures are of Thane 0.2.0. 0.3.0 measures level with it in our own runs, and has no official run yet.
- Each entry is as good as its author made it. Thane's was written by Thane's author.
- A difference of a few hundredths is within what two runs of the same entry differ by.

## Earlier runs {#history}

::history js-framework-benchmark

## Raw data {#raw-data}

[As JSON](/data/js-framework-benchmark.json) and [as CSV](/data/js-framework-benchmark.csv). All samples of all entries are in [the official results](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html).
