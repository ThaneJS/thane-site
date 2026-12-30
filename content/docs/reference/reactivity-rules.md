---
title: Reactivity rules
description: The numbered rules a Thane app has to follow for its page to follow its state, each with code that builds and code that does not.
order: 40
checked: 2026-12-27
keywords: [SG, TM, CP, WH, RP, AS, AC, rules of signals, reactive mistakes]
related:
  - /docs/concepts/reactivity-model
  - /benchmarks/what-the-build-refuses
  - /errors
  - /docs/agents/the-check-loop
---

Most mistakes with signals look like working code. The page shows the right value once, and then stops following. Thane writes down what has to hold as {build-checks/rules} short rules, and its build refuses code that breaks one.

A rule is one sentence with a number, such as "SG-2: a read is followed in a template, in a `computed` and in an `effect`, and nowhere else". Its page has an example that builds, an example that does not, and what the build prints for the second. Thane's own test suite builds every one of those examples and compares the output word for word, so a rule cannot drift away from what the compiler does.

| Letters | About |
| --- | --- |
| SG | Signals, computeds, linked signals and effects |
| TM | What a template reads |
| CP | Props of a component |
| WH | Conditionals with `when()` |
| RP | Lists with `repeat()` |
| AS | Async computeds, which load data |
| AC | Actions, which save it |

You do not have to learn them before you start. The build names the mistake when you make one, and says what to write. The rules are for the moment after that, when you want to know why.

How a component is declared and what markup a template may hold is not in this list. Those errors are under [error codes](/errors).

## All rules {#all-rules}

<RuleList />

## What only a running app shows {#only-a-running-app}

A build reads code and does not run it, so six mistakes get past it. A development build reports each one as it happens, with an error in the console that starts with `[thane]`:

- A computed calls a function that calls another one, and that one writes a signal. One call deep, the build refuses it (`THANE418`).
- A template calls something whose type the build cannot read, and it turns out not to be a signal.
- Two or more signals keep setting each other.
- A `computed()` got a function that returns a promise, where its type did not say so.
- `onCleanup()` is called where nothing would ever run the clean-up: outside a setup, an `onMount` and an effect.
- `optimistic()` runs after its action has ended, for example in a timer that the action did not wait for.

A production build has none of these checks, and pays nothing for them. Click through a new feature once in `thane dev` with the console open: that is the part no build can do for you.
