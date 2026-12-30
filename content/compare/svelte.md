---
title: Thane and Svelte
description: Two compilers with signals. Svelte 5 hides them and Thane shows them. The same list in both, with speed, size, warnings and errors compared.
order: 30
kind: comparison
layout: article
checked: 2026-12-27
related: [/docs/migrate/from-svelte, /compare, /docs/concepts/how-the-compiler-works, /benchmarks/js-framework-benchmark, /benchmarks/app-size]
keywords: [svelte, thane vs svelte, svelte 5, runes, sveltekit]
---

Svelte made the case that a framework can do its work in a compiler, and Thane rests on the same idea. The two differ in taste. Svelte wants the code to look like ordinary variables and HTML, and is ready to transform a good deal to get there. Thane leaves the reads and writes visible, and spends its compiler on refusing what would go wrong.

## The same list in both {#the-same-list}

<Example id="compare-svelte" />

Svelte's file is the shortest on any of these pages. The three states of a load are one block, `{#await}`. A field is bound to a variable, and `{const …}` declares a value right where it is needed.

Thane's file does the same with more signs, and one thing besides. If the list depended on a signal, a category for example, the async `computed()` would load it again, abort the older request and keep the old list meanwhile. In Svelte the block would be given a new promise, and show its loading text again. Svelte's newer answer is [`await` in components](https://svelte.dev/docs/svelte/await-expressions). It keeps the screen steady while new data loads, and is still behind an experimental option.

## Measured {#measured}

js-framework-benchmark gives Svelte 5.42.1 a score of {js-framework-benchmark/score.svelte}. For Thane 0.2.0 it is {js-framework-benchmark/score.thane}. Lower is better, 1 is the best there can be, and both are from the run with Chrome 158. This site describes the Thane after that.

<Chart id="speed" />

At this distance the choice of framework will not be felt. Selecting a row, where the two differ the most, took {js-framework-benchmark/04_select1k.svelte} ms in Svelte and {js-framework-benchmark/04_select1k.thane} ms in Thane, on a processor slowed down four times.

A counter, minified and gzipped, is {app-size/counter.svelte} KB with Svelte and {app-size/counter.thane} KB with Thane. That is mostly the runtime, which an app carries once. The benchmark's own app is {js-framework-benchmark/size.svelte} KB and {js-framework-benchmark/size.thane} KB.

<Chart id="counter-size" />

With an agent, one full app cost ${agent-benchmark/cost.sveltekit} in SvelteKit and ${agent-benchmark/cost.thane} in Thane, as the median of three sessions. SvelteKit's app sent more script, {agent-benchmark/script.sveltekit} KiB against {agent-benchmark/script.thane} KiB. It still showed its largest content first, after {agent-benchmark/largest-content.sveltekit} ms against {agent-benchmark/largest-content.thane} ms. A server that sends finished HTML has that advantage, and Thane has no server.

## Warnings and errors {#mistakes}

Both compilers know a lot about your code. The difference is what they do with it.

| The mistake | Svelte | Thane |
| --- | --- | --- |
| State is read once, outside the template | Warning, `state_referenced_locally` | Error `THANE417` |
| A plain variable is changed and shown | Warning, `non_reactive_update` | Error `THANE417` |
| A list or an object is changed in place | Works, because `$state` is a proxy | Error `THANE434` |
| A derived value writes to state | Error when it runs, `state_unsafe_mutation` | Error `THANE418` in the build |
| An effect starts itself again and again | Error when it runs, `effect_update_depth_exceeded` | Error `THANE435` in the build |
| Two rows have the same key | Error when it runs, `each_key_duplicate` | Error when it runs, in development only |
| The failure of a load is left out | Nothing: `{:catch}` is optional | Error `THANE420` |
| An image without `alt`, a click on a `<div>` | Warning, one of a long list on accessibility | Nothing |

“Nothing” stands for a check that we did not find in the documentation. The last row is worth a second look. Svelte's compiler checks markup for accessibility, and Thane's does not. For Thane you need [another tool](/docs/guide/accessibility) for it.

A warning can be silenced with a comment, and a team can treat warnings as errors in its checks. With that setting the two are closer than the table looks.

## What Svelte has and Thane does not {#what-svelte-has}

- **SvelteKit.** Rendering on a server, form actions that work without script, server-only modules, and adapters for many hosts.
- **Motion.** `transition:` with an outro that is played to its end, `animate:` for rows that change place, springs and tweens.
- **Deep reactivity.** An assignment to a field of an object in a list is an update. So is `push()`.
- **Less to type.** Most components are shorter in Svelte.
- **Boundaries.** `<svelte:boundary>` catches errors below it and can show a pending state.
- **Context, and snippets with parameters.**
- **Editor support for the whole file,** and `svelte-check` for the command line. Thane's editor support is TypeScript's, so mistakes in markup wait for the check.
- **A team, a large community, and component libraries** such as shadcn-svelte, Bits UI and Skeleton.
- **A build that runs on any recent Node.** Thane wants one exact version of Bun.

## Which one {#which-one}

**Choose Svelte** if you enjoy the syntax, because you will read it every day. Choose it for a site that a server renders, for an interface with a lot of motion, and for forms that have to work before the script is there. For most people who like compilers and small downloads, it is the better known and better equipped answer.

**Thane may fit** if you would rather have TypeScript files and no syntax of their own, and see from the code what is reactive. Another reason is a build that stops where Svelte warns. And for a widget on another site, the size of the runtime can decide it alone.

## Sources {#sources}

Read on 26 December 2026, when Svelte was at 5.63.0 and SvelteKit at 3.7.0. The Svelte file above was built and run with 5.63.0. It uses [declaration tags](https://svelte.dev/docs/svelte/declaration-tags), which need 5.56.

- Svelte: [`$state`](https://svelte.dev/docs/svelte/$state), [`$derived`](https://svelte.dev/docs/svelte/$derived), [`{#await}`](https://svelte.dev/docs/svelte/await), [compiler warnings](https://svelte.dev/docs/svelte/compiler-warnings), [runtime errors](https://svelte.dev/docs/svelte/runtime-errors), [transitions](https://svelte.dev/docs/svelte/transition), [boundaries](https://svelte.dev/docs/svelte/svelte-boundary), [SvelteKit](https://svelte.dev/docs/kit/introduction)
- Speed and size: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), [our page about it](/benchmarks/js-framework-benchmark) and [App size](/benchmarks/app-size)
- Agents: [the agent benchmark](/benchmarks/agents)
