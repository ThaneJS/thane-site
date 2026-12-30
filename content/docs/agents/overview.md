---
title: Working with a coding agent
description: What an agent is told about Thane, what the build guarantees about its work, and what is left for you to review.
order: 10
checked: 2026-12-27
keywords: [ai, agent, llm, vibe coding, AGENTS.md, review, generated code]
related:
  - /docs/agents/set-up-an-agent
  - /docs/agents/the-check-loop
  - /agents
  - /benchmarks/agents
  - /docs/reference/reactivity-rules
---

A coding agent has read a great deal of React and next to nothing of Thane. Left alone, it writes React under other names. This page is for the person who gives it the work: what brings it onto the right track, what the build catches, and where your own eyes are still needed.

## Three things do the work {#three-things}

**One guide.** `AGENTS.md` ships in the package. It has a small app that uses every form the compiler accepts, the types of the API, and a line on each error an agent tends to meet. It stays under 3,000 words because an agent reads it before every task. Thane's tests build the app in it, so it cannot promise something the compiler refuses.

**One command.** `thane check` reports type errors, lint rules and template errors in one run, and builds nothing.

**One form for each thing.** A second spelling is an error that names the first. The agent does not have to choose, and what it writes looks like what is there already.

[Set up an agent](/docs/agents/set-up-an-agent) puts the first two in place. [The check loop](/docs/agents/the-check-loop) shows a draft being corrected.

## What a passed check tells you {#what-it-tells-you}

The build refuses the mistakes it can read from the code. These are the ones that otherwise pass a review, because the page looks right until something changes:

| In the draft | What the build reports |
| --- | --- |
| A signal read into a variable, and the variable shown | `THANE417` |
| An array or an object changed in place | `THANE434` |
| A load that nobody told what to show when it fails | `THANE420` |
| A save whose failure nothing reads | `THANE421` |
| A write after an `await`, from a value read before it | `THANE422` |
| A request written by hand, where a slow answer can win | `THANE423` |
| A clean-up that is returned and never runs | `THANE428` |
| A link to a path that no route has | `THANE437` |

The full list, with an example for each, is under [reactivity rules](/docs/reference/reactivity-rules).

## What it does not tell you {#what-it-does-not}

- **Whether it is the right app.** A page can follow its state perfectly and show the wrong number. Say what you want as a test, and have the agent run it: [testing](/docs/guide/testing).
- **Whether it is safe.** The check does not look at which addresses become links, or at what your server allows. See the [security model](/docs/concepts/security-model#yours).
- **Whether people can use it.** Some markup errors are caught. Labels, focus and contrast are yours to look at: [accessibility](/docs/guide/accessibility).
- **What only a running page shows.** Six mistakes appear in the console of a development build and nowhere before. Ask the agent to open the page and read the console, if it can.

A list of what builds and misbehaves is kept under [known limitations](/docs/concepts/known-limitations#not-reported).

## Reviewing the result {#reviewing}

The check takes a class of questions off your list, and these are worth the time it saves:

1. Read the store files first. They hold the state and what may change it, and they are where a wrong idea of the task shows.
2. Look at what is shown when a load fails. The build makes sure that something is, and not that it makes sense.
3. Look for state that is there twice: a signal that is copied from another by hand is a `computed()` or a `linked()` signal in waiting.
4. Search for changed settings. An agent that cannot satisfy a rule may turn it off under `"lint"`, or give the check another entry.

## Is it worth it? {#is-it-worth-it}

This was measured with one model, one app and a few sessions in each framework. A session with Thane costs less than one with React, and about the same as one with Vue or Astro. On defects that hidden tests can find, it is level with the large frameworks, and it writes more to get there. The [agent benchmark](/benchmarks/agents) and the [defect benchmark](/benchmarks/defects) have the figures, the method and what they do not show.
