---
title: Thane and Vue
description: Vue 3.5 and Thane share the setup that runs once. The same list in both, measured speed and size, and what a mature framework gives you.
order: 20
kind: comparison
layout: article
checked: 2026-12-27
related: [/docs/migrate/from-vue, /compare, /docs/guide/templates, /benchmarks/agents, /benchmarks/js-framework-benchmark]
keywords: [vue, thane vs vue, vue 3, vapor mode, nuxt, pinia, single-file component]
---

Read a Vue component with `<script setup>` and a Thane component one after the other, and you will see the same program. State is made once, computed values follow it, and the template reads both. So the choice between them is seldom about the model. It is about the file format, about size, and mostly about everything that exists around Vue.

## The same list in both {#the-same-list}

<Example id="compare-vue" />

Vue's template says it in fewer signs. `v-model` and `v-for` are attributes, and refs lose their `.value` in the markup. Thane has a call at each read, and functions around the parts that come and go. In exchange its file is plain TypeScript, which needs no language plugin.

The load is where they part. Vue's documentation [keeps the data and the error in two refs](https://vuejs.org/guide/reusability/composables.html#async-state-example). The template then puts the three states in order. `<Suspense>` would do it for you, and Vue still marks it as experimental. Libraries such as TanStack Query cover the rest.

In Thane those states belong to the async `computed()`, and the build insists on a place for the failure.

## Measured {#measured}

Vue 3.5.39 scores {js-framework-benchmark/score.vue} in js-framework-benchmark, where 1 is the fastest entry in every operation. Thane 0.2.0 scores {js-framework-benchmark/score.thane}. That is the run with Chrome 158, with the release before the Thane described here.

<Chart id="speed" />

The app of that benchmark downloads as {js-framework-benchmark/size.vue} KB with Vue and as {js-framework-benchmark/size.thane} KB with Thane. Its first paint came after {js-framework-benchmark/first-paint.vue} ms and {js-framework-benchmark/first-paint.thane} ms.

<Chart id="download-size" />

These figures are about to age. Vue 3.6 is a release candidate as this is written, and brings [Vapor Mode](https://github.com/vuejs/core/releases/tag/v3.6.0-beta.1), which compiles a component without the virtual DOM. Vue's authors say that it reaches the level of Solid and Svelte 5. If speed is your reason to look at Thane, wait for that release and measure it.

In the agent benchmark the two are level. A session that built the whole app cost ${agent-benchmark/cost.vue} with Vue and ${agent-benchmark/cost.thane} with Thane, as the median of three. Vue's app sends {agent-benchmark/script.vue} KiB of script and Thane's sends {agent-benchmark/script.thane} KiB. Even so, Vue's showed its largest content sooner, after {agent-benchmark/largest-content.vue} ms against {agent-benchmark/largest-content.thane} ms. Less script did not make that page faster.

## What tells you about a mistake {#mistakes}

| The mistake | Vue | Thane |
| --- | --- | --- |
| A list is changed in place | Not a mistake: refs are deep, and `push()` updates the page | Error `THANE434` |
| `.value` or the call is forgotten | `vue/no-ref-as-operand` in the linter, and TypeScript in many places | Error `THANE414` |
| A prop is taken apart | Works since 3.5. The compiler warns when it is watched without a function | Error `THANE417` |
| A computed writes to other state | `vue/no-side-effects-in-computed-properties` | Error `THANE418` |
| A read after `await` is not followed | By design, and `vue/no-watch-after-await` finds one form of it | Reads after `await` are followed |
| An older answer arrives last | Nothing for a load by hand. `onWatcherCleanup()` is the tool for it | An async `computed()` drops it |
| A failed load is shown nowhere | Nothing | Error `THANE420` |

The rules are those of [`eslint-plugin-vue`](https://eslint.vuejs.org/rules/), and its essential set has all three that are named here. Where the table says “Nothing”, the documentation names no check that we could find. The first row counts in Vue's favour: what Thane forbids there, Vue has made to work.

## What Vue has and Thane does not {#what-vue-has}

- **Nuxt, and rendering on a server.** With streaming, hydration and static generation. Thane writes pages at build time only.
- **A way to begin without a build.** [A script tag on any page](https://vuejs.org/guide/extras/ways-of-using-vue.html) is enough. Thane always needs its compiler, and one exact version of Bun to run it.
- **Transitions and kept state.** `<Transition>`, `<TransitionGroup>` and `<KeepAlive>` are built in.
- **`provide` and `inject`, `<Teleport>`, and slots with props.**
- **Component libraries,** such as Vuetify, PrimeVue and Element Plus.
- **Official companions.** A router, Pinia for state, Vitest, and a browser extension that shows components, state and events.
- **An editor that reads templates.** Vue's language tools check a binding against the type of the component's props while you type.
- **Documentation in many languages, and a decade of answered questions.**

Thane has a router and scoped styles of its own. Beyond those, this list is not close.

## Which one {#which-one}

**Choose Vue** when the app is large and long-lived, when you need Nuxt, when you want ready-made components, or when the page has no build step. Choose it also when the people on the team like HTML with a little logic in it. Vue was made for them.

**Thane may fit** when you want the setup function without the `.vue` file, when each kilobyte counts, or when you want the loading of data checked. It also suits code that a coding agent writes and a build has to judge. It is young and small, and [its limits](/docs/concepts/known-limitations) are written down.

## Sources {#sources}

Read on 26 December 2026, when Vue was at 3.5.48 and 3.6 was a release candidate. The Vue file above was built and run with 3.5.48.

- Vue: [reactivity](https://vuejs.org/guide/essentials/reactivity-fundamentals.html), [props](https://vuejs.org/guide/components/props.html), [watchers](https://vuejs.org/guide/essentials/watchers.html), [composables](https://vuejs.org/guide/reusability/composables.html), [`<Suspense>`](https://vuejs.org/guide/built-ins/suspense.html), [the rendering mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html), [ways of using Vue](https://vuejs.org/guide/extras/ways-of-using-vue.html), [the linter's rules](https://eslint.vuejs.org/rules/), [3.6.0-beta.1](https://github.com/vuejs/core/releases/tag/v3.6.0-beta.1)
- Speed and size: [js-framework-benchmark, Chrome 158](https://krausest.github.io/js-framework-benchmark/2026/chrome158.html), and [our page about it](/benchmarks/js-framework-benchmark)
- Agents: [the agent benchmark](/benchmarks/agents)
