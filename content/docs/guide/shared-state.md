---
title: Shared state
description: State that several components use is a signal in a file of its own. How to write a store, keep its writes in one place, and choose where state lives.
group: State
order: 80
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE419]
comingFrom:
  react: "Context, or a store library. Here you import the signal, and there is no provider."
  vue: "A Pinia store, or a `ref` that a module exports. Thane has only the second."
  svelte: "Shared state in a `.svelte.ts` file. Any `.ts` file will do, and the signal itself can be exported."
  solid: "A signal that a module exports, or `createStore` and a context."
  angular: "A service in `root`, as a module and without injection."
do:
  - "Keep state in the component that uses it until a second one needs it."
  - "Put shared state in a file of its own, with the functions that change it."
  - "Export it as a `ReadonlySignal` when only the store should write it."
  - "Keep loaded data in the async `computed()` that loads it."
dont:
  - "Look for a provider or a context. There is none."
  - "Copy a store's value into a signal of a component."
  - "Keep in a store what only one component reads."
  - "Expect a store to be emptied when the user leaves a page."
related: [/docs/guide/signals, /docs/guide/loading-data, /docs/recipes/pass-state-deep, /docs/recipes/save-on-the-device, /docs/recipes/test-state]
---

A basket is filled on one part of the page and counted on another. The two components have no parent that would want to know about it. In Thane they share it the way two files share anything: one exports it, and both import it.

<Example id="shared-state-basket" />

Look at the files. `Menu` calls `add()`, `Summary` reads `basket()`, and `Shop` knows nothing of either.

## A store is a file {#stores}

A signal does not need a component. Create one at the top level of a file and it exists once for the whole app, from the first import until the page is closed. That file is the store. Nothing has to be registered, installed or wrapped around the app.

A path such as `stores/Basket.ts` says what the file is. That is a convention, which the `stores/Counter.ts` of a new project follows, and the compiler reads nothing into it.

What a store exports is usually three kinds of things: state to read, values worked out from it, and functions that change it. Components call the functions by the names your users would use, `add` or `empty`. How the lines are kept is known in one place.

## Let only the store write {#only-the-store-writes}

An exported `signal()` can be written by any file that imports it. In a small app that is fine. When it is not, export the same signal under a type that cannot be written, as the basket does:

| In `stores/Basket.ts` | Who can use it |
| --- | --- |
| `const lines = signal<Tea[]>([])` | This file, to read and to write |
| `export const basket: ReadonlySignal<Tea[]> = lines` | Everyone, to read |

It is the same signal, so nothing is copied and nothing runs. The type stops the write, and the check says where it was tried.

## Functions that read a store {#functions-that-read}

A store can also export a plain function. Call it in a template, and the template follows what the function read:

<Example id="shared-state-currency" />

`money()` lives in another file, and reads the currency there. The prices change with it all the same. Formatting, permissions and translations fit this form well.

## Where should this state live? {#where-state-lives}

| The state | Where |
| --- | --- |
| Is used by one component | A signal in its setup |
| Is used by a component and its children | A signal in the parent, handed on as [props](/docs/guide/props) |
| Is used in places far apart, or on several pages | A store |
| Should survive a reload | A store [saved on the device](/docs/recipes/save-on-the-device) |
| Should be in a link that someone can send | [The address](/docs/recipes/filters-in-the-url) |
| Belongs to a server | [An async `computed()`](/docs/guide/loading-data), in a store if several places show it |

Start at the top of the table, and move state down when it has a reason to go. Moving a signal from a setup into a file changes its import and little else.

## Common mistakes {#common-mistakes}

Writing a read-only signal of a store from a component is refused, and the way out is a function in the store:

<Example id="shared-state-written-elsewhere" />

A second mistake shows only later. A list that was loaded from a server is copied into a signal of the store, and from then on there are two lists. Keep the async computed as the state, and let the others read it.

## Limits {#limits}

- **There is one of each store.** Two separate baskets on one page need a function that makes one, `createBasket()`, and props that hand it on.
- **Nothing resets it.** On signing out, call a function of the store that puts back the first values.
- **There is no context**, which some frameworks use to give a part of the page another value. [Pass state deep](/docs/recipes/pass-state-deep) lists what to do instead.
- **There are no tools for time travel** and no log of changes. An effect in the store can write one.
- **In a test**, a store keeps its state from one case to the next. See [Test state](/docs/recipes/test-state).
