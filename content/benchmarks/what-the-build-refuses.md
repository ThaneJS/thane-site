---
title: What the build refuses
heading: What Thane's build refuses, and what gets past it
description: 75 programs that another checker rejects, written in Thane. 40 are refused, 16 build and are correct, 3 build and misbehave, 16 have no equivalent.
layout: article
kind: benchmark
order: 40
keywords: [guarantee, rules, compiler, reactive mistakes, lint]
related: [/docs/reference/reactivity-rules, /errors, /docs/concepts/known-limitations]
---

"If it builds, it updates" is a claim about programs that nobody has written yet, so no list can prove it. What can be shown is what the build does with programs that someone else picked.

[ReactiveScript](https://github.com/solidjs/reactivescript) is an experimental language whose checker refuses reactive mistakes before the code runs. Its specification has a list of programs that must be refused. 75 of them are about writes and async values. Each was written in Thane, checked, and run in three browsers if it built.

| What Thane does | Programs |
| --- | ---: |
| The build refuses it | {build-checks/scenarios.refused} |
| It builds, and what it was refused for does not happen | {build-checks/scenarios.correct} |
| It builds, and misbehaves | {build-checks/scenarios.misbehaves} |
| Thane has nothing to write it with | {build-checks/scenarios.no-equivalent} |

## The three that misbehave {#misbehaves}

All three are one mistake. A page shows a message for one class of failure and nothing for any other, so a request that fails in another way leaves an empty place. The build asks that a failure is shown, and does not know which failures a condition leaves out.

Write a message for any error first, and the special ones inside it. [Loading data](/docs/guide/loading-data) has the pattern.

## The rules {#rules}

What an app has to get right for its page to follow its state is written down as {build-checks/rules} numbered rules. Each has an example that builds and one that is refused, and Thane's own tests build all of them. The build prints {build-checks/codes} codes in all, with the ones for templates and for the build itself.

- [The reactivity rules](/docs/reference/reactivity-rules)
- [Every error code](/errors), each with a program that fails and its fix

## What these numbers do not say {#caveats}

- **A program that ReactiveScript refuses is not always a mistake in Thane.** The two treat writes differently, and 16 of the programs are correct in Thane.
- **"No equivalent" is not a pass.** The mistake cannot be made in that form, because Thane lacks the feature.
- **Each program is one way to write it.** Another developer may write one that gets past the build.
- **The list is of one day.** It is from ReactiveScript 0.3, commit `bbe2a18` of 25 November 2026.

## Every program {#programs}

The second column is the rule that refuses the program in ReactiveScript.

<FromDocs file="benchmarks/reactivescript-scenarios.md" section="The Programs" />

## Method {#method}

A program is written as a Thane developer would write it. Where Thane's build asks for something that the program is not about, the port has it. A port that builds runs in Chromium, Firefox and WebKit, and a test clicks what the original's description clicks.

```sh
git clone https://github.com/thanejs/thane
cd thane && bun install && bun run build
bun test src/compiler/testing/reactivescript-scenarios.test.ts
```

[The whole account](https://github.com/thanejs/thane/blob/master/docs/benchmarks/reactivescript-scenarios.md) is in Thane's repository, with the source of each port. The counts are here [as JSON](/data/build-checks.json) and [as CSV](/data/build-checks.csv).
