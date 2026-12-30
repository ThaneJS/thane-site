---
title: Undo and redo
heading: Undo and redo in Thane
description: Keep the values before and after the present one in a single signal. A history of 24 lines works for any value that is replaced as a whole.
group: State
order: 210
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [history, time travel, ctrl+z, revert, command pattern]
comingFrom:
  react: "`useReducer` with `past`, `present` and `future`, or a package such as `use-undo`."
  vue: "`useRefHistory` from VueUse, or a `ref` with two arrays."
  svelte: "`$state` with two arrays, or `StateHistory` from Runed."
  solid: "`createSignal` with two arrays, or `createUndoHistory` from Solid Primitives."
  angular: "A `signal` in a service with two arrays."
errors: [THANE434]
related: [/docs/guide/signals, /docs/guide/shared-state, /docs/recipes/keyboard-and-pointer-events, /docs/recipes/toast]
---

Click a few squares of the quilt, then take the last ones back. <kbd>Ctrl</kbd> <kbd>Z</kbd> and <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Z</kbd> do the same, or <kbd>Cmd</kbd> on a Mac, as long as the focus is in the quilt.

<Example id="undo-and-redo" />

`stores/History.ts` knows nothing of quilts. Copy it, and give it any value.

## How it works {#how-it-works}

### Every change is a new value {#new-values}

A signal is written with a new array or object, never with a changed one. That rule pays off here: the array from three clicks ago is still what it was, so keeping it is enough. There is nothing to copy and no list of opposite commands to maintain. The build holds you to it:

<Example id="thane434-item" />

### Three parts in one signal {#one-signal}

`steps` holds `past`, `now` and `next` together. An undo moves a value from the end of `past` to `now`, and the old `now` to the front of `next`. Because it is one write, no binding ever sees a history that is half moved.

A new change empties `next`. After going back three steps and drawing something else, the old future is gone, as it is in every editor.

### Computed values for the page {#what-the-page-reads}

`value`, `canUndo` and `canRedo` are computed from `steps`. The page reads those and cannot write them, so each change goes through `write()`. The buttons are disabled when there is nowhere to go.

## Variations {#variations}

### Take back the last removal {#one-step}

A list with a "Remove" button rarely needs a whole history. It needs one way back, and a message that offers it:

<Example id="undo-and-redo-remove" />

The message replaces the question "Are you sure?", which people click away without reading. When the removal is also saved to a server, [an optimistic update](/docs/recipes/optimistic-updates) belongs around it.

### Many small changes, one step {#one-step-for-many}

Dragging a slider writes a value for each pixel, and nobody wants to undo pixel by pixel. Keep the value of the drag in a signal of its own, and call `write()` when the pointer is released. For a text field the `change` event marks that moment.

### A history for the whole app {#in-a-store}

Make the history in a store module instead of a setup. The toolbar and the canvas import the same one, and it survives a change of route.

## Pitfalls {#pitfalls}

**Do not take <kbd>Ctrl</kbd> <kbd>Z</kbd> from a text field.** The browser undoes typing by itself. The handler here is on the quilt, where there is no field. One on `window` has to look at where the key was pressed, as [the shortcut recipe](/docs/recipes/keyboard-and-pointer-events#shortcut) does.

**Put a limit on it.** A hundred steps of a small array cost little, and a hundred versions of a large document do not. Values that share their unchanged parts, as `{ ...row, done: true }` does, take the room of what changed.

**Not every signal belongs in it.** Which tab is open and what is selected are no work of the visitor. If they are in the history, an undo appears to do nothing.

## Accessibility {#accessibility}

Each square is a button with `aria-pressed` and a name such as "Row 2, column 4", so the quilt can be made without seeing it. The two buttons are there for everyone who does not know the keys. In the list, the message has `role="status"`, which has it read out when it appears.
