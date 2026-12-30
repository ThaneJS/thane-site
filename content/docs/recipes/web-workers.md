---
title: Run heavy work in a web worker
heading: Web workers in Thane
description: Count, parse or sort without freezing the page. An async computed starts a worker for each run, and ends the one that nobody waits for.
group: App concerns
order: 2060
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`new Worker(new URL(…, import.meta.url))` in an effect, or Comlink."
  vue: "`useWebWorker` or `useWebWorkerFn` from VueUse."
  svelte: "An `import` with `?worker` in Vite, started in `onMount`."
  solid: "`createWorker` from `@solid-primitives/workers`."
  angular: "`ng generate web-worker`, with `new Worker(new URL(…, import.meta.url))`."
related: [/docs/guide/loading-data, /docs/reference/computed, /docs/recipes/static-assets, /docs/guide/performance]
---

JavaScript does one thing at a time. While a function counts primes for two seconds, no click is answered and no animation moves. A worker is a second thread that does the counting.

<Example id="web-workers" />

Move the slider quickly. The page keeps up, because each new number ends the count before it.

## How it works {#how-it-works}

**To the component, the work is a request.** `found` is a `computed(async …)` that returns a promise, as if a server had been asked. `when()` shows its states, the last result stays while a new one is counted, and an older answer cannot arrive after a newer one.

**The abort signal ends a worker.** The async computed aborts a run when `limit` changes or the component goes. `countPrimes` rejects then, and `terminate()` stops the thread in the middle of its loop. Without that, ten moves of the slider would leave ten counts running.

**The worker is made from a function.** `count` is turned into text, put into a `Blob`, and started from the address of that. The advantage is that there is no second file. The condition is that `count` uses nothing from outside itself: no import, no constant of the module, no signal.

## Variations {#variations}

### A worker with imports {#a-file-of-its-own}

Real work often needs a library. Then the worker is a file, and it has to be bundled by itself. Bun does that in one command, and the result goes into `public`:

```ts title="src/workers/Primes.ts" unchecked="a worker: it is built by itself, and has no page"
import { count } from '../app/services/Count.js';

onmessage = (event: MessageEvent<number>) => postMessage(count(event.data));
```

```json title="package.json"
{
  "scripts": {
    "workers": "bun build ./src/workers/Primes.ts --outdir ./public/workers --target browser --minify",
    "build": "bun run workers && thane build --prod"
  }
}
```

The app starts it by its address:

```ts unchecked="it starts a file that the reader's own build makes"
const worker = new Worker('/workers/Primes.js', { type: 'module' });
```

### One worker for many questions {#one-for-many}

Starting a thread takes a moment. For many short jobs, keep one worker and give each question a number that comes back with its answer. You can no longer end a job by ending the worker, so this is for work that is quick.

### Large data {#large-data}

`postMessage()` copies what it sends. An `ArrayBuffer` can be handed over instead, with `worker.postMessage(buffer, [buffer])`. The page has it no longer afterwards.

## Pitfalls {#pitfalls}

- **`new Worker(new URL('./workers/Primes.ts', import.meta.url))` does not work here.** Other build tools recognise that line and bundle the file. Thane's build leaves it as it is and says nothing, and the browser finds no such file.
- **A worker has no page.** `document` and `window` are not there, and neither are your signals. Send values in, and write the result to a signal outside.
- **A policy may forbid it.** With a [Content-Security-Policy](/docs/recipes/content-security-policy), a worker from a `Blob` needs `worker-src blob:`.
- **Measure first.** Something that takes a few milliseconds is over before a worker has started.

## Accessibility {#accessibility}

The status says that work is going on, and that it has ended. It does not repeat the number of each step, which a screen reader would read out while the slider is moving.
