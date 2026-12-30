---
title: Thane for coding agents
heading: An agent can build with Thane, and know that it works
description: One guide to read, one command that checks everything, and errors that say what to write. What it costs, and how to set up your agent.
layout: article
kind: page
keywords: [ai, agent, llm, coding agent, assistant, skill, mcp, vibe coding]
related: [/docs/agents/set-up-an-agent, /docs/agents/the-check-loop, /docs/agents/machine-endpoints, /benchmarks/agents]
---

A coding agent has seen thousands of React apps and next to no Thane. It writes what it remembers from elsewhere, and in most frameworks that builds. In Thane it does not: the build refuses the mistake and prints the line to write instead, so the agent corrects itself before you look.

## The check loop {#the-check-loop}

1. **Write.** The guide in the package has every form Thane accepts, in about 3,000 words.
2. **Check.** `thane check` reads the whole project and reports everything in one run. It builds nothing.
3. **Fix.** Each error has a `fix:` line with the code to write. The agent writes it and checks again.

This is what an agent sees. Press **Apply the fix** for what it writes next.

<Example id="home-total" />

[The check loop, step by step](/docs/agents/the-check-loop) has the output as JSON too.

## What it costs {#cost}

The same app, a Pokédex with 54 tests, was built by a coding agent in each framework, from the same spec. Every app passed every test.

<Chart id="agent-cost" />

Astro's median is lower than Thane's, and Vue's is level with it. With three sessions each, the ranges of those three overlap, so they are not ranked. React, Next.js and Angular cost more in every session.

The apps differ more in what they send to a browser:

<Chart id="agent-script" />

[The method, the caveats and every figure](/benchmarks/agents)

## Does it leave fewer bugs? {#defects}

Not fewer than React, on the evidence so far. A second benchmark counts the reactive defects that sessions leave behind, with hidden tests. Thane comes out level with React, Solid and Angular there, though no model had been trained on it. A Thane session writes more to get there.

[What was tested, and what it found wrong in Thane](/benchmarks/defects)

## Give your agent the guide {#give-it-the-guide}

`thane init` writes an `AGENTS.md` into a new project, which most coding agents read by themselves. In a project you have already, name the guide in your own instructions:

```text title="AGENTS.md"
This project uses Thane. Read node_modules/thane/AGENTS.md before you write a component.
Run `bunx thane check` after every change, and do what each `fix:` line says.
```

An agent that supports skills can use the one in the package instead. [Set up an agent](/docs/agents/set-up-an-agent) has both ways.

<CopyPrompt title="A prompt to build with Thane" what="this app: [say what you want to build]" />

## What the site serves to machines {#endpoints}

| Address | What it is |
| --- | --- |
| [`/llms.txt`](/llms.txt) | An index: every page's Markdown, with a line on each |
| [`/AGENTS.md`](https://thanejs.dev/AGENTS.md) | The guide, as in the package |
| [`/llms-medium.txt`](https://thanejs.dev/llms-medium.txt) | Guides, recipes and reference in one file |
| [`/llms-full.txt`](/llms-full.txt) | Every page of the docs |
| `<any page>.md` | That page as Markdown. |
| [`/api.json`](/api.json) | Every export, with its signature |
| [`/errors.json`](/errors.json) | Every build error, with its cause and fix |
| [`/examples.json`](/examples.json) | Every example, with its files |
| [`/data/index.json`](/data/index.json) | The records behind the figures on this site |

[Machine endpoints](/docs/agents/machine-endpoints) describes each of them.

## What the build does not do for you {#limits}

- It does not know what your app is for. An agent can build the wrong thing, without an error.
- It does not catch every reactive mistake. [Known limitations](/docs/concepts/known-limitations) lists the ones that build.
- It has no test runner. Ask your agent for end-to-end tests as well: [Testing](/docs/guide/testing).
