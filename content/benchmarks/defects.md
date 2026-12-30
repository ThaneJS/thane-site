---
title: Defects that agents leave behind
heading: How many reactive defects does a coding agent leave behind?
description: The same features built by agents in five frameworks, then run against hidden tests. Thane is level with React, Solid and Angular.
layout: article
kind: page
order: 60
keywords: [bugs, quality, hidden tests, agent, correctness]
related: [/benchmarks/agents, /agents, /benchmarks/what-the-build-refuses]
---

Agents build an app, its checker and its visible tests pass, and the session ends. Then hidden tests run the app under bad timing: answers that arrive out of order, requests that fail, a live feed that has to be closed. Each hidden test that fails is one defect.

**The short answer: in Thane no fewer than in React.** React, Solid 2.0, Angular and Thane come out level, and the suite does not rank them.

## The last full set {#last-set}

105 sessions with a model of middle size: five frameworks, seven features, three sessions each.

| Framework | Sessions without a defect |
| --- | ---: |
| React 19 | 21 of 21 |
| Solid 2.0 | 21 of 21 |
| Angular 22 | 21 of 21 |
| Thane | 21 of 21 |
| ReactiveScript | 17 of 21 |

A small model did the four harder features in 60 sessions: Solid 2.0 had 12 of 12 without a defect, React and Angular 11, Thane 10 and ReactiveScript 2.

## What it does show {#what-it-shows}

- **An unknown framework was no handicap.** The models have seen a great deal of React and nothing of Thane. A guide and `thane check` made up for that.
- **It takes more writing to get there.** In the last full set a Thane session wrote 1.36 times what a React one did. It reads the guide, checks and corrects.
- **The build's errors were used.** In the first set with a small model, the first check refused the Thane app in 12 of 15 sessions. All 15 ended without a defect.

## What it does not show {#caveats}

- That agents write fewer bugs in Thane. They did not.
- Anything about differences of one or two sessions. A cell is three to five runs.
- That a zero means no defects. A mistake that no test looks for is not counted.
- An outside view. The tests were written by Thane's author, from the brief and a React app first. Every hidden test passes against a reference app in each framework.

## Every set {#sets}

Thirteen sets were run between 10 and 25 December 2026, including the ones where Thane did worse. A set compares its frameworks with each other. Two sets compare only when their model is the same version.

| Set | Model | Sessions | Without a defect |
| --- | --- | ---: | --- |
| First | Large | 60 | Of 15: React 15, Solid 14, ReactiveScript 14, Thane 15 |
| Second | Small | 60 | Of 15: React 15, Solid 14, ReactiveScript 9, Thane 15 |
| Third | Middle | 30 | Of 15: ReactiveScript 10, Thane 12 |
| Fourth and fifth | Middle | 30 | Of 15: Thane 13, then 15 |
| Sixth | Middle | 105 | Of 21: React 18, Solid 18, ReactiveScript 10, Thane 17, Angular 19 |
| Seventh | Middle | 21 | Of 21: Thane 16 |
| Eighth and ninth | Middle | 42 | Of 21: Thane 13, then 18 |
| Tenth | Middle, newer | 105 | Of 21: React 21, Solid 21, ReactiveScript 17, Thane 21, Angular 21 |
| Eleventh | Middle, newer | 21 | Of 21: Thane 21 |
| Twelfth | Small | 60 | Of 12: React 11, Solid 12, ReactiveScript 2, Thane 10, Angular 11 |
| Thirteenth | Middle, newer | 7 | Of 7: Thane 6 |

Several sets led to fixes in Thane or its guide. [The whole account](https://github.com/thanejs/thane/blob/master/docs/benchmarks/defects.md) has what each found.

## Method {#method}

A session gets a brief, a fake backend, its framework's checker and four visible tests. It starts fresh, and can run the checker and the tests 15 times in all. The method is that of ReactiveScript's own evaluation, with frameworks added and the defects counted by kind.

The harness, the briefs, the tests, a reference app for each brief in each framework, and every app the sessions left are in [`bench/defects`](https://github.com/thanejs/thane/tree/master/bench/defects), with the commands to run them.
