---
title: Lifecycle
description: What runs when a component appears and when it goes. The setup, onMount, onCleanup and onDestroy, their order, and what Thane ends for you.
group: Components
order: 30
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE428, THANE415]
comingFrom:
  react: "`useEffect` with an empty list is `onMount`, and the function it returns is given to `onCleanup()`."
  vue: "`onMounted` and `onUnmounted`. The setup is `setup()`."
  svelte: "`onMount` and `onDestroy`. A cleanup is not returned from `onMount`."
  solid: "`onMount` and `onCleanup`, with `onMount` as a key of the object that the setup returns."
  angular: "`ngAfterViewInit` or `afterNextRender` is `onMount`, and `DestroyRef.onDestroy` is `onCleanup()`."
do:
  - "Call `onCleanup()` beside the line that starts what has to stop."
  - "Read a ref in `onMount` or later. In the setup its element is `null`."
  - "Leave `computed()`, `linked()` and `effect()` of a setup alone: they end with the component."
dont:
  - "Return a cleanup from `onMount` or `effect()`."
  - "Load data in `onMount`. A `computed(async …)` starts by itself, and is cancelled by itself."
  - "Look for a hook that runs after each update. An `effect()` follows a value."
  - "Call `onCleanup()` in an event handler or after an `await`."
related: [/docs/guide/components, /docs/guide/effects, /docs/guide/element-refs, /docs/reference/on-cleanup, /docs/recipes/use-a-dom-library]
---

Most components need nothing from this page. Their state, their computed values and their listeners in the template are set up with them and go away with them. The hooks are for what Thane cannot know about: a timer, a listener on `window`, a chart from another library, the focus.

<Example id="lifecycle-brew-timer" />

Start the timer, pour the tea, and start again. Each start is a new instance, with a clock of its own that begins at zero.

## The order {#the-order}

| When | What runs |
| --- | --- |
| The component is mounted | Its setup, once |
| Its elements are on the page and its signals are connected | `onMount`. That of a child runs before its parent's |
| It is taken away | `onDestroy`, then the `onCleanup()` functions in the order they were registered |

A component goes when the `when()` around it hides it, when its row leaves the list, when the router shows another page, or when its parent goes. Children are taken away before their parent. The same rules hold for each, so nothing special is needed for a component deep inside a page that is left.

There is no hook for "after an update", because a component as a whole never updates. To react to a change of a value, use [an effect](/docs/guide/effects), which names the value by reading it.

## Set up and undo in one place {#on-cleanup}

`onCleanup()` registers a function for the end of whatever is running: the component, when it is called in a setup or in `onMount`. In the timer it stands right below `setInterval`, and that is its point. What is started and what stops it are read together, and a second timer would bring its own second line.

`onDestroy` is the other form, a key beside `onMount`. It is one function for the whole component, which is fine when there is one thing to undo and its variable is in the setup already.

Both kinds of listener do not need the same care. A handler in the template, such as `@click`, is removed with its element. One that you add yourself to `window`, `document` or a media query stays until you remove it.

## Reach an element {#elements}

In the setup there are no elements yet. A [ref](/docs/guide/element-refs) gets its element when the template is connected, and `onMount` is the first place that can use it:

<Example id="lifecycle-focus-on-open" />

The field is a component of its own so that its `onMount` runs at the moment the field appears. In the parent, `onMount` would have run long before anyone clicked.

By then the element is in the document, so it can also be measured and scrolled to. That holds for a component in a list row as well.

## What ends by itself {#ownership}

A `computed()`, a `linked()` signal and an `effect()` that a setup or an `onMount` creates belong to the component. They stop following their signals when it goes, and you never call `dispose()` on them. A request that an async computed has under way is aborted.

This is about where something is created, not where it is used. A computed in [a store](/docs/guide/shared-state#stores) belongs to no component, and lives as long as the page does. One that a click handler creates belongs to nobody either, and has to be disposed by hand.

## Common mistakes {#common-mistakes}

In React the function that an effect returns is its cleanup. Thane does not look at what `onMount` returns, so a listener added that way would never be removed:

<Example id="lifecycle-returned-cleanup" />

A hook with a slip in its name, `onMoun`, would never run and never say so. The build reports a key that nothing reads as `THANE415`.

## Limits {#limits}

- **`onCleanup()` works only where something will end:** in a setup, in `onMount` and in the run of an effect. Elsewhere a development build throws, because nothing would ever call the function.
- **The setup cannot wait.** It is not `async`. For data see [Loading data](/docs/guide/loading-data).
- **A goodbye animation needs the element to stay.** `when()` and `repeat()` remove an element at once, and there is no hook that delays it. [Enter and leave](/docs/recipes/enter-and-leave) shows what to do.
