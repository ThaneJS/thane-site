---
title: What a guide of 3,000 words is worth
description: Eighteen agent sessions built the same app in Thane. Each round of three changed the guide, and the cost of a session fell by a third.
kind: post
layout: article
date: 2026-12-26
author: The Thane project
related: [/benchmarks/agents, /docs/agents/set-up-an-agent, /blog/a-page-for-every-error]
---

A coding agent that has never seen a framework reads its source. That is what the first three sessions with Thane did: each read 163,000 characters of the package's types and code before the app was done. The guide it came with had 2,000 words, and they were not enough.

The task was Nolan Lawson's [agent framework benchmark](https://nolanlawson.com/2026/10/28/the-ai-cost-of-javascript-frameworks/): build a Pokédex from a spec, until 54 tests pass. Thane had six rounds of three sessions. After each round, whatever the agent had stopped to look up was written down or fixed.

<Chart id="agent-rounds" />

## What the agent looked up {#what-it-looked-up}

It was rarely the reactive part. The first guide explained signals, templates and errors well enough. What sent the agent into the source was everything around them. How do routes get their parameters? Which options does the command line have, and what type does an event have?

The second guide answered those and had one whole app in it. The characters read fell from 163,000 to 68,000. In the last round they were 39,000.

## Some answers were not words {#not-words}

- **Page data came too late.** All three sessions of the second round loaded a page's data in the route's guard and kept it in a store of their own. The guide could have explained that. Thane got a page load instead, and the pattern went away.
- **The server gave up.** Two sessions replaced `thane serve` with a server they wrote. They were right: it had three defects.
- **A class name collided.** An app's own `product-card` class picked up the styles of a component called `ProductCard`. The component's class is Thane's own now.

An agent does not complain. It works around the problem and goes on, so its transcript is worth reading even when all tests pass.

## What it was worth {#worth}

The median session cost {agent-benchmark/cost.thane} dollars in the last round and 4.51 in the first. Three sessions a round are few, and neighbouring rounds overlap. The first and the last do not.

Part of the gain is the fixes and not the guide, and the two cannot be told apart here. [The benchmark's page](/benchmarks/agents) has every round, the other frameworks, and what the comparison does not show.

## If you maintain a library {#for-maintainers}

Give an agent a task, then read what it read. Every file of your source that it opened is a question your docs did not answer.
