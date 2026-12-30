---
title: Moving from Solid to Thane
description: Solid's model without its JSX. The setter that disappears, the async rules that change, one departure board in both, and what stays behind.
order: 40
checked: 2026-12-27
errors: [THANE414, THANE417, THANE404, THANE434]
related: [/compare/solid, /docs/guide/signals, /docs/guide/loading-data, /docs/concepts/reactivity-model, /docs/migrate/into-an-existing-page]
keywords: [solid, solidjs, createSignal, createMemo, createEffect, stores, solidstart]
---

You can skip the hard part. A Solid component runs once, a signal is a function, props are read where they are used, and an update writes to the DOM directly. All of that is true in Thane as well. What changes is the notation, the rules around async values, and how much is there.

The Solid on this page is 2.0. Where 1.x differs in a way that matters for the move, the text says so.

## From one API to the other {#from-one-to-the-other}

| In Solid | In Thane |
| --- | --- |
| `const [count, setCount] = createSignal(0)` | `const count = signal(0)` |
| `count()`, `setCount(1)`, `setCount((n) => n + 1)` | `count()`, `count(1)`, `count(count() + 1)` |
| `createMemo(() => …)` | `computed(() => …)` |
| `createMemo(async () => …)`, or `createResource` in 1.x | `computed(async (signal) => …)` |
| `createSignal(() => props.value)`, a signal that follows | `linked(() => props.value)` |
| `createEffect(compute, apply)` | `effect(() => …)`, one function that reads and acts |
| `onSettled`, or `onMount` in 1.x | `onMount` in the returned object |
| `onCleanup` | `onCleanup()` |
| `untrack` | `untrack()` |
| `flush()` after a write | Nothing: a write is applied at once. `batch()` groups several |
| `createStore` | Signals inside items, or a new object for each change |
| `createContext`, `useContext` | A prop, or signals in a module |
| JSX | An `html` template |
| `<Row item={item()} />` | `${Row({ item: item() })}`: the read is followed, as in Solid |
| `<Show when={…} fallback={…}>` | `when(condition, one, other)` |
| `<Switch>` and `<Match>` | A `when()` in the last branch of another |
| `<For each={…} fallback={…}>` | `repeat(items(), (item) => …, { key: 'id', empty })` |
| `<Loading>`, `<Errored>` | `when(loaded, …, { loading, failed })` |
| `createOptimistic`, `action(function* …)` | `optimistic()` of a loaded value, inside an `action()` |
| `<Portal>` | [A second mount, or a `<dialog>`](/docs/recipes/render-outside-the-parent) |
| `ref={input}` | `<input ${input}>` with `ref()` |
| Solid Router | `defineRoutes()` in `thane/router` |

## A departure board, twice {#a-departure-board}

<Example id="from-solid" />

The shape is the same down to the names. Two things are worth a look. The setter is gone, so `minute` is one function that reads without an argument and writes with one. And Solid's `onSettled` returns its cleanup, where Thane has you register it:

<Example id="thane428" />

## What works differently {#what-works-differently}

### One function reads and writes {#one-function}

A Solid accessor can be handed on without fear that somebody writes it. A Thane signal can be written by whoever holds it. To give out a value that others only read, export a `computed()` of it, or use the type `ReadonlySignal`.

Forgetting the call is the same mistake in both. Solid's types refuse an accessor as the child of an element. Thane's build also reports one in a condition, where a function is always true:

<Example id="thane414-condition" />

### Keyed by a field, not by identity {#keys}

`<For>` recognises a row by the object, unless it is told otherwise. `repeat()` goes by the `key` you name. When a server sends new objects for the same records, the rows stay, and their texts are updated.

Rows cannot be made with `.map()`, and a choice cannot be a ternary. Both work in Solid's JSX:

<Example id="thane404" />

### Writes are seen at once {#writes}

Solid 2.0 collects writes and applies them together, so [a read after a write gives the old value](https://docs.solidjs.com/concepts/reactivity) until the batch has run. Thane is closer to 1.x: the next line reads the new value, and the DOM has it too.

### The screen is not held {#the-screen-is-not-held}

This one changes how a page behaves, and no message will tell you. When a signal changes and an async value depends on it, Solid 2.0 keeps the whole frame on its old values until the new one has arrived. The heading and the data change together.

Thane updates everything else at once. The loaded region keeps its last value, and `loading()` is true meanwhile. So a heading that reads `id()` can stand above the data of the previous id for a moment. Read the heading from the loaded data when the two belong together.

### Loading states belong to one value {#loading}

`<Loading>` catches any async read below it, in any component. In Thane a state belongs to one `computed()`, and is shown by a `when()` in the component that owns it:

<Example id="template-syntax-async" />

In return there is no read that throws because it is too early. `forecast()` is `undefined` until the first answer, and its type says so. Reads after an `await` are followed as well, which they are not in Solid. The function is also given an `AbortSignal`, so there is no controller to write.

### No draft to change {#no-stores}

A Solid store hands you a draft, and `draft.todos[0].done = true` is a precise update. A Thane signal does not look inside its value, so the same line is an error on a signal that holds an array:

<Example id="thane434-item" />

If your app is built on stores, plan for this before anything else. The nearest thing is an item whose changing fields are signals themselves. [Lists](/docs/guide/lists) and [shared state](/docs/guide/shared-state) show it.

## What Solid has and Thane does not {#no-equivalent}

- **Stores and projections**, with updates to one field deep in a tree.
- **Server rendering**, with streaming, hydration and server functions. [Prerendering](/docs/guide/prerendering) happens at build time only.
- **Boundaries for a subtree.** `<Loading>`, `<Errored>` and `<Reveal>`.
- **Screens that hold,** `isPending`, `latest` and `createDeferred`.
- **Context.** Solid's documentation [warns against state in a module](https://docs.solidjs.com/guides/state-management) where a server renders, because visitors would share it. Thane has no server, so the module is the answer there.
- **An async iterable as the source of a value.** A stream is [read in an effect](/docs/recipes/live-data).
- **JSX,** with the type checking and the editor support that come with it.
- **Diagnostics for speed.** Solid's development build can say which part ran too often, and which load waited for another.

## Moving a real app {#checklist}

1. Count the uses of `createStore` and of server functions. Those two decide how large the move is.
2. Move shared signals into store modules. Each pair becomes one signal, and a setter that had rules in it becomes an exported function.
3. Replace context by those modules, or by props where the value differs per branch.
4. Turn JSX into templates, from the leaves up. `class` and `for` stay as they are, and `onClick` becomes `@click`.
5. For each `<Loading>`, find every async value below it, and give each of them its own `loading` and `failed`.
6. Look for headings and controls that relied on the held screen, and read them from the loaded data.
7. Keep the page alive all the while with [one mounted part at a time](/docs/migrate/into-an-existing-page).
8. Run `bunx thane check` after each file and the end-to-end tests after each page.
