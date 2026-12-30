---
title: What an agent costs to build an app
heading: What a coding agent costs to build one app
description: "The same Pokédex in seven frameworks and Thane, built by a coding agent until 54 tests pass. Cost, time, tokens, and what each app ships."
layout: article
kind: benchmark
order: 30
keywords: [ai, llm, agent cost, tokens, pokedex, nolan lawson]
related: [/agents, /benchmarks/defects, /docs/agents/the-check-loop]
---

A coding agent gets a written spec of a Pokédex: a list, filters, pages of details, screenshots and design tokens. It builds the app in the framework it is told to use, until 54 tests pass. The benchmark is [Nolan Lawson's](https://nolanlawson.com/2026/10/28/the-ai-cost-of-javascript-frameworks/). Thane is not in his published run, so all of it was run again on 25 and 26 December 2026 with Thane added.

<Chart id="agent-cost" />

All 38 apps are right: each passed the whole suite again in a clean sandbox. So this is about what a right app costs, and not about who gets it right.

- **Astro's median is the lowest.** Vue's is level with Thane's. The ranges of the three overlap, so three sessions do not rank them.
- **React, Next.js, Angular and ReactiveScript cost more in every session** than Thane did in its dearest.
- **Thane had help the others had not.** Its row is the last of six rounds, and what one round ran into was fixed before the next.

## What the apps ship {#script}

<Chart id="agent-script" />

Astro draws every page on the server and sends 1 KiB. Among the apps that draw in the browser, Thane's send the least script. SvelteKit and Vue show their largest content first, after about 1.2 seconds, and the Thane apps show theirs after 1.7 seconds, as Astro's do.

## Six rounds of Thane {#rounds}

<Chart id="agent-rounds" />

The first sessions read more than 100,000 characters of Thane's source each, because they had never seen Thane and the guide left things out. After each round the guide was changed to hold what they had looked for.

| Round | What was new | Read of Thane's own files |
| --- | --- | ---: |
| 1 | A guide of 2,000 words | 163,000 characters |
| 2 | A guide of 3,000 words, with a whole app | 68,000 |
| 3 | A page can load its data before it shows | 43,000 |
| 4 | The guide answers more of what was looked up | 31,000 |
| 5 | Every type is in the guide | 33,000 |
| 6 | `thane serve` is fixed | 39,000 |

From the second round on, the ranges of neighbouring rounds overlap, so one step proves little. The first and the last are far apart.

## Method {#method}

- **One model for all frameworks,** and a fresh session each time, in a Linux sandbox with four processors.
- **The spec, the tests, the data and the first line of the prompt** are the original's.
- **Three sessions a framework,** and two for ReactiveScript. The figure is the median, and the line goes from the least to the most.
- **The cost** is at the model's list price, read from each session's transcript.
- **Skills that a framework's authors publish** were given to the agent. Next.js, Angular, SvelteKit and Thane have them.

The original has five sessions a framework and an older model, so its published figures do not compare with these.

## Run it yourself {#reproduce}

The harness is [the original's repository](https://github.com/nolanlawson/agent-framework-benchmark), read at commit `b95ada0`. It names what it needs. A session costs a few dollars.

## What it does not show {#caveats}

- One app, one model, three sessions. Another app could give another order.
- Next.js, Angular, SvelteKit and Astro offer servers and plugins for an agent's client. They were left out, which may cost those four something.
- Thane was a version that npm did not have at the time.
- The finished apps were not read by a person. They pass the tests, and [the defect benchmark](/benchmarks/defects) looks for what tests like these miss.

## Raw data {#raw-data}

[As JSON](/data/agent-benchmark.json) and [as CSV](/data/agent-benchmark.csv). [Thane's repository](https://github.com/thanejs/thane/blob/master/docs/benchmarks/agent-framework-benchmark.md) has the whole account.
