---
title: The reactivity model
description: What happens between a write to a signal and the change on the page, in which order, and what that asks of your code.
order: 20
checked: 2026-12-27
keywords: [signals, fine-grained, dependency tracking, notification, glitch, ownership, setup runs once]
related:
  - /docs/guide/signals
  - /docs/reference/reactivity-rules
  - /docs/concepts/how-the-compiler-works
  - /docs/concepts/design-decisions
---

When you write `count(5)`, what runs? In Thane the answer is short: the bindings that read `count`, the computeds that read it, and the effects that read it. The component does not run again. Nothing above it or below it does either.

Press the buttons and watch the counts:

<Example id="reactivity-model-runs" />

The name and the price are two texts of one template. Each one runs when its own signal changes. The setup ran once, when the component was put on the page, and it will not run again however often you click.

## A setup is not a render function {#setup-is-not-render}

A component's function looks like a render function and is not one. It makes the state, connects it to a template, and is finished. After that the signals do the work.

So a plain variable in a setup is a snapshot. Expect it to follow its signal, and you get this:

<Example id="reactivity-model-read-once" />

`total` was a number, worked out from the two bags there were at the start. As a computed it is a value that knows where it came from. The same goes for a prop that is copied into a variable, and for an object taken apart at the top of a setup.

The benefit is on the other side: a variable, a timer or an open socket in a setup stays where it is. No handler or object has to be memoised to keep it the same, because none is made twice.

## How a read is followed {#how-a-read-is-followed}

Reading is calling. Where the call stands decides what follows it:

| Where `count()` is called | What happens when `count` changes |
| --- | --- |
| In a template's `${…}` | That binding writes its node again |
| In a `computed()` or a `linked()` | The value is worked out again |
| In an `effect()` | The function runs again |
| In a setup, a handler, `onMount` or `untrack()` | Nothing. The value was read once |

In a template, most reads are found by the compiler, which subscribes the binding to the signals it can name. A function that the template calls is followed as it runs, so the signals in a helper from another file count too. Computeds and effects follow what they read as they run, and forget a signal that the last run did not touch.

This is why `${count}` without the call is an error and not a shortcut. Without the call nothing has been read, and the page would show a function.

## The order of things {#the-order}

One write goes through these steps before the next line of your code runs:

1. The signal takes the new value. If it is the same value by `Object.is`, everything stops here.
2. The subscribers are told in the order they subscribed: bindings write the page, computeds work out their values and tell their own.
3. The effects run, once each. They find the page already updated.

There is no queue until the next frame and no `nextTick` to wait for. After `count(5)` the text on the page says 5, on the next line of the same function.

The price of that directness is that two writes are two updates. An effect that reads both signals sees the state in between:

<Example id="reactivity-model-batch" />

A booking from the 10th to the 5th never made sense, and the effect was handed it. A `batch()` holds the news back until both values are written. Use one when two signals only make sense together, or keep the two values in one signal.

A write inside an effect is told when the run has ended. An effect that writes a signal it also reads runs again, until it writes nothing new. The build refuses the ones that can never come to rest (`THANE435`). One that writes any signal can run twice for a single batch, so its work should be safe to repeat.

## A new value, not a changed one {#new-values}

Signals compare by identity. An array that has one more item in it is the same array, so `items().push(tea)` tells nobody, and is refused (`THANE434`). Write a new one: `items([...items(), tea])`.

That can look wasteful for a long list. What is made again is the array of references. The rows on the page are matched by their keys, and those that did not change are left alone. A row with a lot of its own state can hold signals, so that a change to it touches no list at all: see [large lists](/docs/recipes/large-lists).

## Who cleans up {#ownership}

What a setup makes belongs to the component. Its computeds, effects and loads end when the component leaves the page, and `onCleanup()` adds what Thane cannot know about, such as a timer. Inside an effect, `onCleanup()` belongs to that run, and what it registers is called before the next one.

State in a module belongs to nobody. It lives as long as the page does, which is what makes [a store](/docs/guide/shared-state#stores) a store.

## Loaded data is a value too {#loaded-data}

A `computed()` with an `async` function follows the same model. It reads signals, and it runs again when one of them changes. Reads after an `await` count as well, because the compiler carries the tracking across it. Only the newest run may give its value, so a slow answer to an old question is dropped.

While it runs there is a value that may be missing, a `loading()` and an `error()`, and the template says what to show for each. Nothing above the component waits for it. Other frameworks can hold a whole part of the page until its data is there, and Thane has nothing of that kind: [known limitations](/docs/concepts/known-limitations#loading) says what to do instead.

## What was given up {#trade-offs}

- **The call is noise.** `user().address().city` has two pairs of brackets that a framework with a proxy or a compiler for variables would spare you. In return you can see in the code what is followed, and TypeScript can see it too.
- **You have to know that setups run once.** People who come from a framework that renders again will write the snapshot above. Thane's answer is a build that refuses it.
- **Changing in place is not allowed**, although JavaScript is at its shortest there.
- **A development build checks more than a production build does.** Signals that keep setting each other are stopped with an error in `thane dev`. In a production build nothing stops them.

The same model as numbered rules, with code that builds and code that does not, is under [reactivity rules](/docs/reference/reactivity-rules).
