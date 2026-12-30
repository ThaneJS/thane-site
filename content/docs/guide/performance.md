---
title: Performance
description: What an update costs, why lists need keys, when to batch, how pages become files of their own, what holds on to memory, and how to measure all of it.
group: Quality and shipping
order: 230
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE434, THANE428]
keywords: [memo, useMemo, lazy loading, bundle size, memory leak, slow list, rerender]
comingFrom:
  react: "There is nothing to memoise: no `memo()`, no `useCallback()`. `lazy()` is an `import()` in the route table."
  vue: "`v-once` and `v-memo` have no equivalent, because a component is not drawn again. `defineAsyncComponent()` is an `import()`."
  svelte: "The same idea of small updates. A keyed `{#each}` is `repeat()` with a `key`."
  solid: "The same model. `<For>` is `repeat()` with a `key`, and `lazy()` is an `import()`."
  angular: "There is no change detection to tune, and no `OnPush`. `track` is `key`, and `loadComponent` is the same."
do:
  - "Give `repeat()` a `key` when rows can move, come or go."
  - "Write only the signals that changed, and keep a value that can be worked out in a `computed()`."
  - "Load each page with `import()` in the route table."
  - "Call `onCleanup()` beside whatever has to be stopped."
  - "Measure a production build, and never `thane dev`."
dont:
  - "Bring habits such as `memo()` or a stable callback along. There is nothing for them to do."
  - "Put every write into `batch()`."
  - "Split small components into files that are loaded later."
  - "Draw ten thousand rows at once because each is cheap."
related: [/docs/recipes/large-lists, /docs/recipes/measure-updates, /docs/recipes/load-code-on-demand, /docs/recipes/analyse-the-bundle, /docs/concepts/what-ships]
---

An app can be slow in three ways. It loads slowly, it answers a click slowly, or it gets slower the longer it is open. This page starts with the click, goes on to loading, and ends with memory and with how to measure.

<Example id="performance" />

One bid creates a new array of three hundred lots, and changes one text on the page. Turning the list round moves the rows, and the browser counts each one twice: once as it is taken out and once as it is put in.

## What an update costs {#updates}

A component's function runs once. A write to a signal then runs the parts of the page that read it, and those only. There is no pass over the component, and no comparison of an old tree with a new one.

So the cost of an update depends on how many places read the signal, and not on how large the page is. For your code that means:

- **Many small signals or one big one?** One signal with a large object runs everything that reads any part of it. Two signals for things that change apart run less. When only a few places read it, either will do.
- **Work that is repeated.** An expression in the template is worked out at each change. If it sorts a long list, and three places show it, put it into a [`computed()`](/docs/guide/computed). It runs once for all of them.

## Keys in lists {#keys}

`repeat()` gets a whole new list each time, and has to find out what is different. With `key: 'id'` it can tell that a row has moved. The row's elements then move with it, and so does whatever was typed into them.

Without a key, rows are matched by their position. Taking the first of three hundred away then writes new texts into all the others. The page is right in the end, by the longest way. [Lists](/docs/guide/lists) has the details.

Rows that nobody can see cost something as well. When a list runs into the thousands, draw only those in view: [Large lists](/docs/recipes/large-lists).

## Several writes, one update {#batch}

Every write takes effect at once. Two in a row are two updates, and whatever reads both signals runs twice:

<Example id="performance-batch" />

Without the batch the effect also runs for 480 by 480, a size that the picture never had. With `batch()` it waits until both numbers are there. That is worth a line when the work is heavy, or when the state in between makes no sense. For a text or a class it is not.

## Code splitting {#code-splitting}

An app that is one file makes a visitor of the home page wait for the code of the settings. In the route table, write each page as a function that imports it:

```ts unchecked="one line out of a route table"
'/settings': { component: () => import('./pages/Settings.js').then((m) => m.SettingsPage) },
```

The build makes a file for each page, and puts what several pages use into a file that they share. Nothing else has to be configured.

Waiting for one file to find out about the next is slow on a phone. In a production build each page's HTML therefore names all the scripts of its route, and the browser fetches them together. When someone follows a link, the present page stays until the code of the next has arrived.

Any other part can be split off in the same way, such as an editor that opens on a click. [Load code on demand](/docs/recipes/load-code-on-demand) shows how. Do it for what is large and seldom used, because each file is a request of its own.

## Memory {#memory}

A page that is open all day must give back what it took. Most of that happens without you: when a component goes, its signals stop being followed, its computeds and effects end, and its listeners in the template go with the elements.

What you start yourself, you stop yourself:

<Example id="performance-memory" />

Take the stopwatch away, and the number of running timers goes back to zero. Remove the `onCleanup()` and it would go up with every egg, while each old timer went on writing a signal that nothing shows.

Look for these when an app grows: `setInterval`, a listener on `window` or `document`, an observer, a socket, and objects of another library that have a `destroy()`. A `subscribe()` on a signal of a store belongs in the list too.

A module is never taken away. What a store collects stays until you remove it, so give a cache a limit.

## Measure before you change anything {#measuring}

| Question | How to find out |
| --- | --- |
| What is in my bundle? | `thane build --prod --analyze`, and [Analyse the bundle](/docs/recipes/analyse-the-bundle) |
| How large is it when sent? | `thane build --prod --gzip`, which writes a `.gz` and a `.br` file beside each |
| Which update is slow? | The browser's performance panel, and [Measure updates](/docs/recipes/measure-updates) |
| Does it leak? | Open and close the same view twenty times, and compare two heap snapshots |

Measure what you would publish. A development build is larger and does checks that a production build leaves out.

How Thane compares with other frameworks is a separate question, and [the benchmarks](/benchmarks) answer it with their methods and their weak spots.

## Common mistakes {#common-mistakes}

In React an effect returns its cleanup. Here nothing calls what an effect returns, so each run would leave a timer behind:

<Example id="performance-returned-cleanup" />

The other is hard to see: a list that is changed in place. Sorting the array of a signal gives the same array, so nothing is told and nothing moves. That is `THANE434`, and `toSorted()` is the fix.

## Limits {#limits}

- **There is no scheduler.** An update that takes long holds the page until it is done. Cut heavy work into pieces, or do it in [a web worker](/docs/recipes/web-workers).
- **`batch()` covers what runs before it returns.** Writes after an `await` in it are on their own again.
- **`--splitting` works on `import()` only.** The build does not split a file because it is large.
