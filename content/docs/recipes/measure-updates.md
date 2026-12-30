---
title: Measure an update
heading: Measure an update in Thane
description: Time what your script does and when the browser has drawn it, on the device that matters, before you make anything faster.
group: Performance
order: 1320
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [performance, profiling, benchmark, performance.now, devtools, slow render]
comingFrom:
  react: "`<Profiler onRender={…}>` and the Profiler of React DevTools."
  vue: "`app.config.performance = true`, which writes marks to the Performance panel."
  svelte: "The Performance panel, and `$inspect` to see what runs."
  solid: "The Performance panel, and Solid Devtools."
  angular: "The profiler of Angular DevTools, and `enableProfiling()`."
related: [/docs/guide/performance, /docs/recipes/large-lists, /docs/recipes/analyse-the-bundle, /docs/concepts/reactivity-model]
---

"It feels slow" has two possible causes: your script takes long, or the browser does with what the script has changed. They need different cures. This page raises the price of every tenth of a thousand teas, and shows both times on your own device.

<Example id="measure-updates" />

## How it works {#how-it-works}

**The first number is the script.** Thane updates the page during the write. When `prices(…)` returns, the hundred texts are changed, so two calls of `performance.now()` around it have the whole of your code and of Thane's. There is no scheduler that would do some of it later.

**The second number ends when it is on the screen.** The browser still has to work out styles and layout, and paint. A `requestAnimationFrame()` waits for the next frame, and the `setTimeout()` in it for the moment after. On a screen with 60 frames a second, up to 16.7 ms of that is waiting for the frame.

**The third is for the DevTools.** `performance.measure()` puts a named bar in the "Performance" panel of the browser, under "Timings". There it stands above everything that happened below it.

Press the button several times. The first run is slower, since the browser has not yet compiled the code for speed.

## Variations {#variations}

### What to look at in the DevTools {#devtools}

Record the click in the Performance panel, and look at the colours of what is under your bar:

| It is mostly | Look at |
| --- | --- |
| Scripting | A `computed()` that sorts or filters too much, or runs too often |
| Rendering | The number of elements, and code that reads sizes between writes |
| Painting | Shadows, filters and large pictures that change |

Set the processor to run four or six times slower while you record. A phone in the middle of the range is about that much behind a developer's laptop.

### Which computed runs, and how often {#how-often}

Put `console.count('sorted teas')` in the function. If it counts more than once for one click, it reads a signal that you write several times. `batch()` turns those writes into one update. A production build removes `console` calls, so this works in `thane dev`, or with `--no-drop-console`.

### What your visitors get {#real-visitors}

Measure on their devices and not on yours. A `PerformanceObserver` for `event` entries reports interactions that took long, and [analytics](/docs/recipes/analytics) has a way to send such numbers home.

## Pitfalls {#pitfalls}

**Measuring the development build.** It contains checks and hot updates. Run `thane serve --prod` and measure that.

**One measurement.** Other programs, the battery and garbage collection all have a say. Take ten and look at the middle one.

**Reading sizes in the middle.** `element.offsetHeight` right after a write makes the browser lay out the page at once. In a loop that writes and reads by turns, it does so for every row. Read all sizes first, and write after that.

**Making fast things faster.** A click that is answered in 20 ms feels no better at 10. Time is better spent on [what is downloaded](/docs/recipes/analyse-the-bundle), or on the server's answer.
