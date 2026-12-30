---
title: Optimistic updates
heading: Optimistic updates in Thane
description: Show a change before the server has it. optimistic() in an action puts it on the page at once, and takes it away again when the save fails.
group: Saving data
order: 600
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [optimistic UI, useOptimistic, rollback, mutation, instant feedback, like button]
comingFrom:
  react: "`useOptimistic` with a transition, or `onMutate` and a rollback in TanStack Query."
  vue: "`onMutate` with `setQueryData` in TanStack Query, or a copy that you restore in `catch`."
  svelte: "`withOverride()` on a remote function's query in SvelteKit, or `onMutate` in TanStack Query."
  solid: "`mutate()` of `createResource` with `refetch()`, or `onMutate` in TanStack Query."
  angular: "`set()` on a resource's value and `reload()` when the save fails."
errors: [THANE430, THANE425]
related: [/docs/guide/saving-data, /docs/guide/loading-data, /docs/recipes/refetch-data, /docs/recipes/undo-and-redo]
---

The server needs almost a second for each tick. You do not see it, until you pack the tent.

<Example id="optimistic-updates" />

Tick the mugs, or take the tick from the kettle, and it changes at once and stays. The tent is refused, so its tick goes away again and the page says why.

## How it works {#how-it-works}

### The list stays what the server said {#one-source}

`items` is an [async computed](/docs/guide/loading-data) and holds what was loaded. Nothing on the page writes it. A second signal with a copy of the list would have to be kept equal to it, and that is where most code of this kind goes wrong.

### The action lays the change over it {#over-it}

`items.optimistic(…)` gets a function from the list to the list with the change in it. Whoever reads `items()` sees the result at once: the ticks, and the "2 of 3 packed" below them.

Then comes the request. When it is done `items` loads again, and the change stays until the new list is in, so nothing flickers. When it throws, the change is taken away. There is no `catch` that restores anything.

### The key makes the last click win {#key}

Click the kettle twice, fast. Two saves are on their way, and they may be answered in any order. `{ key: id }` says that both are about the same item, so the later choice takes the place of the earlier one. Two different items do not disturb each other.

### The failure is shown {#failure}

`pack.error()` is what the last failing call threw. Without a line that reads it the build stops, since a tick that disappears without a word looks like a bug.

## Variations {#variations}

### Add an entry that has no id yet {#add}

The server makes the id, so the entry needs one of its own until then. A negative number cannot meet a real one:

<Example id="optimistic-updates-add" />

Sign with more than twenty letters. The entry goes, and the text is back in the field. A visitor who has typed something new in the meantime keeps that.

### A counter {#counter}

A like is a number that others change too. Give a function of the number that is shown, and not a number you worked out before. The build knows the difference:

<Example id="thane430" />

### Without it {#without}

Set `disabled=${pay.pending()}` on the button, change its text, and show the result when it is there. For payments, bookings and anything else that is refused now and then, this is the honest way. Nobody should read "Booked" and find out later that they are not.

## Pitfalls {#pitfalls}

**The function runs more than once.** It is applied again to each list that loads while the save is on its way. Map by id and return a new object. A function that adds one to something outside would count twice.

**It belongs inside an action.** A call from a plain handler would have nothing to take the change back, and is refused with `THANE425`.

**A sum from the server is not in it.** A total or a discount that the server works out stays old until the reload. Work it out in the same function, or show "updating" while `pack.pending()` is true.

**Leaving the page does not cancel the save.** The request goes on, and a failure then has no place to be shown. For work that must not get lost, put the action in a [store](/docs/guide/shared-state#stores), and its error in the frame of the app.

## Accessibility {#accessibility}

The checkbox answers at once, which is worth most to people who cannot see a spinner. When a tick is taken back, the `role="alert"` says why. Name the item in the message, because by then the focus may be somewhere else.
