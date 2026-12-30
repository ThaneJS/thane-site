---
title: The one-file app
heading: The one-file app, line by line
description: A counter with a signal, a value worked out from it, an event and a condition, followed by five more small examples.
layout: article
kind: example
capabilities:
  - defining-a-component
  - local-state
  - derived-values
  - conditionals
  - handlers
  - lists-and-keys
  - two-way-binding
  - loading-empty-and-failed-states
  - events-from-child-to-parent
  - shared-state-between-components
checked: 2026-12-27
related: [/docs/start/quick-start, /learn, /docs/guide/signals, /examples/basic-store]
---

Press the button a few times. The count goes up, the sentence below it follows, and from the fifth click another one appears.

<Example id="counter" />

## Line by line {#line-by-line}

```ts unchecked="the first line of the example above"
import { computed, defineComponent, html, signal, when } from 'thane';
```

Everything comes from one package, and only what you import is in the build. Routing has an entry of its own, `thane/router`, which this app has no use for.

```ts unchecked="a part of the example above"
export const Counter = defineComponent(() => {
```

`defineComponent()` takes a function, the component's setup. It runs once for each `Counter` on the page, and not again when something changes. What you write in it is ordinary code: constants, functions, timers.

```ts unchecked="a part of the example above"
const count = signal(0);
const doubled = computed(() => count() * 2);
```

A `signal()` holds a value that changes. Call it to read it, `count()`, and call it with a value to write it, `count(3)`. A `computed()` is worked out from other values. This one reads `count`, so it is worked out again after `count` was written, and you never tell it to.

```ts unchecked="a part of the example above"
return html`
  <button @click=${count(count() + 1)}>Clicked ${count()} times</button>
```

The template is HTML with a `${…}` where something can change. In text, the value is shown. After `@click=`, what stands there runs at each click, and not before. An attribute can have one too, such as `disabled=${count() >= 10}`, which would stop this counter at ten.

The compiler reads this template during the build. It finds the button and its one text that changes, and writes the code that updates that text. When `count` is written, the text is all that is written on the page: the button stays the same element, with its focus.

```ts unchecked="a part of the example above"
  ${when(count() >= 5, html`<p>That is a lot of clicks.</p>`)}
```

`when()` shows a template while its condition holds, and takes it off the page when it does not. A second template after the first is shown otherwise.

To start it, an app calls `mount()` once, in `src/main.ts`:

```ts title="src/main.ts" unchecked="the entry of an app, where the example above is a component on a page"
import { mount } from 'thane';
import { Counter } from './components/Counter.js';

mount(Counter);
```

## Five more ideas {#gallery}

Each of these has one idea and fewer than fifty lines. Change them in the playground, or take one as the start of something.

### A list that grows and shrinks {#gallery-list}

A signal holds an array, and each change writes a new array. `repeat()` compares them by key, so removing the tent takes one row off the page and leaves the others alone.

<Example id="gallery-list" />

### A form and what it says {#gallery-form}

With `bind:value` a field and a signal are the same value: typing writes the signal, and writing the signal changes the field. A checkbox has `bind:checked`. The sentence below the form reads the same three signals.

<Example id="gallery-form" />

### A list from somewhere else {#gallery-loaded-list}

An async `computed()` loads the ferries, and `when()` shows each of its states. Tick the storm: the function reads that signal, so it runs again, and this time it fails. In an app of yours, `loadFerries()` calls `fetch()` with the same `signal`.

<Example id="gallery-loaded-list" />

### A parent and its child {#gallery-parent-and-child}

Data goes down as a prop, `chosen`. A choice comes back through a function that the parent passes, `onChoose`. The child keeps nothing itself, so there is one value and both components show it.

<Example id="gallery-parent-and-child" />

### State that two components share {#gallery-shared-state}

A signal does not have to live in a component. This one is in a file, the search writes it, and the count and the list read what is worked out from it. No provider wraps them, and neither knows of the other.

<Example id="gallery-shared-state" />

## Where to go next {#next}

The [basic store](/examples/basic-store) puts these ideas together in an app with three addresses. To write one from an empty folder, start with the [tutorial](/learn).

<CopyPrompt what="Build a one-file app" details="It is a single component in src/app/ that is mounted from src/main.ts. It keeps its state in signals, works out the rest with computed(), shows a list with repeat() and a key, and has a label for each field. Ask me what the app should do before you write it." />
