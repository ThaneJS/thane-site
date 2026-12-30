---
title: State machines
heading: Build a state machine in Thane
description: One signal for the state and a table of the moves it allows. Buttons, timers and messages follow from the table, and impossible states cannot be written.
group: State
order: 220
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [finite state machine, XState, statechart, reducer, discriminated union, wizard, status]
comingFrom:
  react: "`useReducer` with a state for each case, or XState with `useMachine`."
  vue: "A `ref` with a union type and a table, or `useMachine` from `@xstate/vue`."
  svelte: "`$state` with a union type and a table, or `FiniteStateMachine` from Runed."
  solid: "`createSignal` with a union type, or `useMachine` from `@xstate/solid`."
  angular: "A `signal` with a union type in a service, or XState."
related: [/docs/guide/signals, /docs/guide/conditionals, /docs/guide/effects, /docs/recipes/multi-step-form]
---

Can a memo be paused and saved at the same moment? With `isRecording`, `isPaused` and `isSaved` it can, and sooner or later some click finds the way there. With one state out of five it cannot.

<Example id="state-machine" />

## How it works {#how-it-works}

### Write the moves down {#the-table}

The object `moves` is the whole machine. For each state it has the names of the moves, and where each one leads. With `as const` the names are kept as types, and `State` is made from them. A state that is not in the table cannot be written.

The buttons are the entries of the present state. A new move is one line in the table, and its button appears.

### Let effects belong to a state {#effects-of-a-state}

The clock runs while the state is `recording`. The effect reads the state, starts a timer when it is the right one, and gives `onCleanup()` the way to stop it. Whatever move leaves the state, the effect runs again and the timer is stopped first. No move has to remember it.

### Go through one function {#one-function}

`go()` is the only place that writes `state`. What belongs to a move and not to a state is done there, such as setting the clock back to zero.

## Variations {#variations}

### States that carry data {#with-data}

A reason exists only when a payment has failed, and a receipt only when it went through. A union type says that, where four separate signals would leave it to your discipline:

<Example id="state-machine-with-data" />

`as('failed')` gives the present state typed as that one, or `undefined`. In the branch of the `when()` there is a `failed.reason`, and asking it for a receipt is a type error.

The action catches its own failure here, because the failure is a state like the others. An action that does not catch has its [`error()`](/docs/guide/saving-data#states) for the same purpose, and for one save that is all you need.

### More than a table {#larger}

States inside states, moves with conditions and a drawing of the whole are what a package such as [XState](https://stately.ai/docs/xstate) is for. Its actor has a `subscribe()` method, so a signal that is written there connects the two.

## Pitfalls {#pitfalls}

**Do not store what follows from the state.** "Can it be saved" is a question to the state, `state() === 'recorded'`. As a signal of its own it is one more thing to keep right.

**A load is a machine already.** Loading, loaded and failed are the states of [an async computed](/docs/guide/loading-data#states), with the late answers handled. Do not build that one by hand.

**A move that is no longer allowed.** A double click can call `pay()` twice before the button is gone. The payment looks at its state first and returns when one is under way.

## Accessibility {#accessibility}

The buttons change with the state, so the one that had the focus may vanish under the finger. `go()` puts the focus on the first button of the new state. It can do so on the next line, because the page has followed the write by then. The state itself is in a `role="status"` element, and is read out at each change.
