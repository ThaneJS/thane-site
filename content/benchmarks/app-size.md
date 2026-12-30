---
title: How much script a small app ships
description: A counter and three small features, written in each framework, minified and gzipped. From the smallest thing to a real one.
layout: article
kind: benchmark
order: 20
keywords: [bundle size, bytes, kilobytes, gzip, download]
related: [/docs/concepts/what-ships, /benchmarks/js-framework-benchmark, /docs/guide/performance]
---

A counter is one component with one number, so its size is close to the least that a framework can ship. The other three apps are features with loaded data, saves and failures, where an app's own code starts to count.

<Chart id="counter-size" />

## Four apps {#apps}

The size of all script, in KB. The three features are the reference apps of [the defect benchmark](/benchmarks/defects), and pass its hidden tests in each framework.

| App | Thane | Solid 2.0 | ReactiveScript | React 19 |
| --- | ---: | ---: | ---: | ---: |
| Counter | {app-size/counter.thane} | {app-size/counter.solid} | {app-size/counter.reactivescript} | {app-size/counter.react} |
| Product catalogue | {app-size/catalogue.thane} | {app-size/catalogue.solid} | {app-size/catalogue.reactivescript} | {app-size/catalogue.react} |
| Cart with saves | {app-size/cart.thane} | {app-size/cart.solid} | {app-size/cart.reactivescript} | {app-size/cart.react} |
| Live stock | {app-size/stock.thane} | {app-size/stock.solid} | {app-size/stock.reactivescript} | {app-size/stock.react} |

React's four are about the same size: almost all of it is React. Thane's grow with what the app uses, because the parts of its runtime that an app does not use are left out.

## Method {#method}

Each app is a minified production build. `thane build --prod` makes those of Thane, and Vite makes all others, without the polyfill it adds for module preloading, as that belongs to no framework. All script of a page is compressed with gzip and counted together. The sources are in [the repository](https://github.com/thanejs/thane/tree/master/bench/defects), with a reference app for each feature in each framework.

## Run it yourself {#reproduce}

```sh
git clone https://github.com/thanejs/thane
cd thane && bun install && bun run build
bun bench/defects/harness/sizes.ts
```

## What it does not show {#caveats}

- Large apps come closer together. A framework's share gets smaller as the app's own code grows, and Thane compiles each template to code, which grows with the app.
- Fewer bytes are faster to download and to start. They say nothing about how an app runs after that.
- The apps were written by Thane's author. Someone who writes React every day may make a smaller one.

## Raw data {#raw-data}

[As JSON](/data/app-size.json) and [as CSV](/data/app-size.csv).
