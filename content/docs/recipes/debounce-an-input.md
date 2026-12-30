---
title: Debounce an input
heading: Debounce and throttle an input in Thane
description: Wait inside the async computed, and a newer letter overtakes the run that is waiting. With a debounced save and a throttle to copy.
group: Events
order: 410
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [debounce, throttle, search as you type, autosave, rate limit, useDebounce, lodash]
comingFrom:
  react: "A `useDebounce` hook with `setTimeout` in `useEffect`, or `useDeferredValue` for slow rendering."
  vue: "`watchDebounced` or `refDebounced` from VueUse, or a `watch` with `setTimeout`."
  svelte: "An `$effect` with `setTimeout` that returns `clearTimeout`, or `Debounced` from Runed."
  solid: "`debounce` and `throttle` from Solid Primitives' `scheduled` package."
  angular: "`debounceTime()` and `throttleTime()` of RxJS."
errors: [THANE423]
related: [/docs/guide/loading-data, /docs/guide/effects, /docs/recipes/filters-in-the-url, /docs/recipes/async-validation]
---

A search field that asks the server for every letter sends six requests for "sencha", and five of them are for words that nobody meant. This one waits until the typing pauses.

<Example id="debounce-an-input" />

Type "ma" quickly and look at the log below the example: one request, for "ma".

## How it works {#how-it-works}

### The wait is a line in the load {#wait-in-the-load}

`found` is an [async computed](/docs/guide/loading-data). It reads `text()`, waits 300 milliseconds and then asks. The next letter changes `text`, so a new run starts, and the one that was waiting stops at its `await` and never gets to the request.

There is no second signal with a delayed copy of the text, and no timer to clear.

### The states are right from the first letter {#states}

A run that waits is a run, so `found.loading()` is `true` from the letter on. "Searching…" appears at once, and not after the pause, when the visitor has begun to wonder.

### An empty field asks nothing {#empty}

The function returns before the wait when there is no text. The outer `when()` hides the list as well, so clearing the field clears the results in the same moment.

## Variations {#variations}

### Save while somebody types {#save}

Sending a change is an [action](/docs/guide/saving-data). An effect starts it after a pause, and its clean-up stops the timer when the next letter comes:

<Example id="debounce-an-input-save" />

The `change` event saves when the field is left, so nobody has to wait for the pause. The line below the field says which of the two states the note is in. Without it an autosave is a promise that the visitor cannot check.

### Throttle a stream of moves {#throttle}

A debounce waits for silence, and a hand that draws is never silent. A throttle lets one through at a time:

<Example id="debounce-an-input-throttle" />

The dot follows each move, and one position in a tenth of a second is sent. The latest value is kept back and sent at the end, so the others see where the hand stopped. When the component goes, `onCleanup(send.cancel)` drops what is still waiting.

| | Runs | Good for |
| --- | --- | --- |
| Debounce | once, after a pause | search, autosave, checking a name |
| Throttle | at a steady pace, and at the end | pointer moves, scrolling, resizing |

## Pitfalls {#pitfalls}

**A debounce is not what keeps the answers in order.** Two requests can still be on their way when the visitor types slowly. Here the async computed drops the older one. A load written into an effect does not, and the build says so:

<Example id="thane423-effect" />

**Saves are not cancelled.** An action that has begun runs to its end. If the server is slow, two versions of the note can be on their way at once. Send a version number with each, or have the server refuse the older one.

**Closing the tab loses the last words.** The timer goes with the page. Where that matters, also [save on the device](/docs/recipes/save-on-the-device) with every letter, which needs no pause.

**300 milliseconds is a guess.** It suits a search on most connections. When the whole list is already on the page, filter it with a [computed](/docs/guide/computed) and leave the wait out.

## Accessibility {#accessibility}

The number of results is in a `role="status"` element, so a screen reader hears "4 found" without leaving the field. The debounce helps here too, because the count is read after a pause and not after each letter. Keep the focus in the field when results arrive.
