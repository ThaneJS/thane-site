---
title: Thane, the TypeScript UI framework
description: "A TypeScript UI framework whose build refuses reactive mistakes: if it builds, it updates. Level with hand-written JavaScript, and small."
layout: wide
kind: page
keywords: [home, thane framework]
---

<section class="hero"><div class="band-inner hero-inner"><div class="hero-words">

<img class="hero-logo" src="/logo.svg" alt="" width="112" height="112">

<h1><span class="eyebrow">Thane, the TypeScript UI framework</span>If it builds, it updates.</h1>

<p class="lead">A reactive mistake builds in most frameworks, and shows as a page that stops following its data. Thane's build finds it, and prints the line to write instead.</p>

<p class="buttons"><a class="button primary" href="/learn">Start the tutorial</a> <a class="button" href="/playground">Open the playground</a></p>

```pm title="Start an app"
dlx thane init my-app
```

</div><div class="hero-code">

::live counter lines=wrapped

</div></div></section>

<section class="band stats" aria-label="Four figures"><div class="band-inner stat-strip">

::stat speed

::stat size

::stat agents

::stat rules

</div></section>

<section class="band"><div class="band-inner beside"><div class="band-words">

## The mistake is a build error {#guarantee}

This total is worked out once. In most frameworks the button would count, and the total would stay at 3.50. Press **Apply the fix**, and it follows.

[How the build knows](/docs/concepts/reactivity-model)

</div><div>

::error home-total

</div></div></section>

<section class="band"><div class="band-inner"><div class="band-words">

## The fastest framework in the public benchmark {#speed}

Thane 0.2.0 is first of the {js-framework-benchmark/rank.entries-without-note} entries without a note in js-framework-benchmark, in the run with Chrome 158 and in the two before. A note marks, for example, an app that changes the DOM by hand, which is a framework's work. The three entries ahead of Thane have one, and two of those are plain JavaScript.

[The whole table, and how it is measured](/benchmarks/js-framework-benchmark)

</div>

::chart speed

<div class="beside even"><div>

### The same task, side by side {#race}

::race

</div><div>

### Thane, on your device {#device}

::device

</div></div></div></section>

<section class="band"><div class="band-inner"><div class="band-words">

## You ship what you use {#size}

Templates become plain DOM code when the app is built, and the parts of the runtime an app does not use are left out. A counter is {app-size/counter.thane} KB in all.

[What ends up in the file](/docs/concepts/what-ships)

</div>

::chart download-size

### What you write, and what ships {#compiled}

::compiled counter

</div></section>

<section class="band"><div class="band-inner beside"><div class="band-words">

## Built for coding agents too {#agents}

An agent that has never seen Thane reads one guide, writes, and lets the build tell it what is wrong. It finished the same app for less than in React, Next.js or Angular.

1. **Write** a component, from the guide in the package.
2. **Check** it with `thane check`, which reads the whole project in one run.
3. **Fix** it from the printed line. Each error says what to write instead.

[Thane for agents](/agents), or [`llms.txt`](/llms.txt) if you are one.

::prompt title="A prompt to build with Thane" what="this app: [say what you want to build]"

</div><div>

::chart agent-cost

</div></div></section>

<section class="band"><div class="band-inner"><div class="band-words">

## From one file to a whole shop {#examples}

Three apps to read, run and change. Each opens in the playground with all of its files.

</div>

::app-cards

</div></section>

<section class="band"><div class="band-inner"><div class="band-words">

## What you get {#features}

One package, with no plugins to choose. Each of these has a guide with examples that run.

</div>

::capability-areas

</div></section>

<section class="band"><div class="band-inner"><div class="band-words">

## How it compares {#compare}

What a component is written in, what runs in the browser, and when you hear of a reactive mistake.

</div>

| Framework | You write | In the browser | A reactive mistake is reported |
| --- | --- | --- | --- |
| **Thane** | `.ts`, with HTML in a tagged template | DOM code, and the signals the app uses | By the build, as an error |
| [React](/compare/react) | `.tsx` | React, which runs a component again and compares | By a linter |
| [Angular](/compare/angular) | `.ts`, with a template language | DOM instructions, and Angular's runtime | By the compiler for some, or as it happens |
| [Vue](/compare/vue) | `.vue` files | Render functions, and Vue's runtime | By a linter, or as it happens in development |
| [Solid](/compare/solid) | `.tsx` | DOM code, and Solid's signals | By a linter, or as it happens in development |
| [Svelte](/compare/svelte) | `.svelte` files | DOM code, and Svelte's runtime | By the compiler as a warning, or as it happens in development |
| [Ripple](/compare/ripple) | `.tsrx` files | DOM code, and Ripple's runtime | By its target's compiler |

Each page has [the same app in both](/compare), what the other framework has that Thane lacks, and the day its docs were read.

</div></section>

<section class="band"><div class="band-inner beside"><div class="band-words">

## What Thane does not do {#limits}

Know these before you start.

[All known limitations](/docs/concepts/known-limitations)

</div><div>

- **It does not render on a server.** Pages can be [written as HTML at build time](/docs/guide/prerendering), and that is where it ends.
- **It has no component libraries of its own.** Any DOM library works, and you write the glue.
- **It is young.** Few people have used it in production, and a search finds few answers.
- **The build does not catch everything.** Of 75 programs that another checker rejects, {build-checks/scenarios.misbehaves} build in Thane and misbehave. [They are listed](/benchmarks/what-the-build-refuses).

</div></div></section>

<section class="band last"><div class="band-inner start"><div class="band-words">

## Start {#start}

Write your first component in the browser, or on your machine with one command.

<p class="buttons"><a class="button primary" href="/learn">Start the tutorial</a> <a class="button" href="/docs/start/quick-start">Quick start</a> <a class="button" href="https://github.com/thanejs/thane">Thane on GitHub</a></p>

</div><div>

```pm title="Start an app"
dlx thane init my-app
install
run dev
```

Questions and ideas are welcome in [the community](/community).

</div></div></section>
