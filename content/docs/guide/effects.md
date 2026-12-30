---
title: Effects
description: An effect runs code outside the page when a signal changes. When it runs, how it cleans up, what it follows, and when you need none.
group: State
order: 60
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE428, THANE435, THANE417]
comingFrom:
  react: "`useEffect`, without the list of dependencies. A cleanup is given to `onCleanup()` and not returned."
  vue: "`watchEffect()`. For the form of `watch()`, read the source and put the rest in `untrack()`."
  svelte: "`$effect`. A cleanup is given to `onCleanup()` and not returned."
  solid: "`createEffect`, with the same `onCleanup()`."
  angular: "`effect()`. The cleanup function is imported, and is not an argument."
do:
  - "Use an effect for what is outside your templates: storage, a timer, a chart, the page's title."
  - "Call `onCleanup()` right after the line that starts something."
  - "Read what the effect should only look at inside `untrack()`."
dont:
  - "Work out a value in an effect and write it to a signal. That is a `computed()`."
  - "Copy one signal into another. That is a `linked()`."
  - "Return a cleanup function."
  - "Load data in an effect. That is a `computed(async …)`."
related: [/docs/guide/computed, /docs/guide/linked-state, /docs/guide/lifecycle, /docs/reference/effect, /docs/recipes/save-on-the-device]
---

Templates keep the page in step with your signals. An effect does the same for everything that is not a template: the browser's storage, a timer, a map from another library. You give it a function, and it runs again whenever a signal that the function read has changed.

<Example id="effects-saved-note" />

Type something and reload this page. The effect is one line. It reads `note()`, so it follows it.

## First ask whether you need one {#do-you-need-one}

An effect is the tool you need least often. Look through this table before you write one:

| What you want | What to use |
| --- | --- |
| A value that follows from others | [`computed()`](/docs/guide/computed) |
| A field that starts from a value and is then edited | [`linked()`](/docs/guide/linked-state) |
| Data that depends on a signal | [an async `computed()`](/docs/guide/loading-data) |
| Something that happens on a click | the click handler |
| Something that happens once, when a component appears | [`onMount`](/docs/guide/lifecycle) |

What is left is a small group: the outside world has to follow a signal, whoever changed it.

## Clean up between runs {#clean-up}

An effect that starts something has to stop it before the next run starts another. `onCleanup()` takes the function that does so:

<Example id="effects-metronome" />

Move the slider while it runs. Each new tempo runs the effect again: first the cleanup of the run before, then the new interval. Pressing Stop runs it too, and that run starts nothing. When the component goes, the last cleanup is called and the effect ends.

A `computed()` or another effect that a run creates is ended in the same way, before the next run.

## Look without following {#untrack}

Everything that is read is followed, and sometimes that is too much. `untrack()` reads without following:

<Example id="effects-radio-log" />

A new station adds a line, which includes the volume. Turning the volume adds none, as it was read inside `untrack()`. The list `heard` is read that way too. Without it, the effect would follow the signal that it writes.

## When it runs {#when-it-runs}

It runs once as it is created, and then after each write to something it read. By then the page has been written. An effect that measures an element therefore finds the new text in it.

Several writes in a [`batch()`](/docs/guide/signals#batch) lead to one run, which sees all the new values. Two writes without a batch lead to two.

What it follows is settled anew by each run. `running()` is read first in the metronome, and while that is `false` the function returns before it reads the tempo. The slider then runs nothing.

## Common mistakes {#common-mistakes}

An effect that is given its cleanup as a return value never calls it, and the intervals pile up:

<Example id="effects-returned-cleanup" />

An effect that writes what it reads asks for itself to be run again. This one could never stop:

<Example id="effects-that-never-rest" />

The third is the effect that copies: `effect(() => { name(user().name); })`. There are now two signals for one value, and a moment when they disagree. The build reports it as `THANE417` and suggests a [linked signal](/docs/guide/linked-state#common-mistakes).

## Limits {#limits}

- **One batch, two runs.** When an effect reads two signals of a batch, and something writes a signal while the batch is being announced, it can run twice. That includes its own writes. Read both signals through one `computed()`, or make sure that a second run does no harm.
- **In a batch the page may be half written** when an effect runs. A text that shows another signal of the same batch can come after it. Measure in an effect that reads one signal.
- **The order of two effects** is not something to rely on. When one needs what the other works out, make that a `computed()` which both read.
- **A loop inside an `if` is not found** by the build. The error above needs a write that always happens. A development build stops signals that keep setting each other, and a production build does not.
- **Created outside a component**, an effect lasts until you call the function that `effect()` returned.
- **An error in one run** is reported in the console, and the effect goes on following.
