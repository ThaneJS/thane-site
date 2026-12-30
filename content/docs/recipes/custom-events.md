---
title: Custom events
heading: Dispatch and listen to custom events in Thane
description: Dispatch a CustomEvent from a component's root and listen with @seat-pick anywhere above it. Declare the event once, and its detail is typed.
group: Events
order: 420
status: built-in
since: 0.2.0
checked: 2026-12-27
keywords: [CustomEvent, dispatchEvent, bubbling, emit, event bus, web components]
comingFrom:
  react: "`dispatchEvent()` in a ref, and `addEventListener` in `useEffect`. A callback prop is the usual way."
  vue: "`dispatchEvent()` with `@seat-pick` on an element. `emit()` reaches the parent and does not bubble."
  svelte: "`dispatchEvent()` with `onseat-pick` on an element above."
  solid: "`dispatchEvent()` with `on:seat-pick` on an element above."
  angular: "`nativeElement.dispatchEvent()` with `(seat-pick)` on an element above. `output()` does not bubble."
related: [/docs/guide/events, /docs/recipes/events-from-child-to-parent, /docs/recipes/custom-elements, /docs/recipes/use-a-dom-library]
---

A hall has rows, and a row has seats. The hall wants to know which seat was picked, and the row has no opinion on it.

<Example id="custom-events" />

`Row` passes no function down and hears nothing. The event goes through it, as a click does.

## How it works {#how-it-works}

### The seat dispatches {#dispatch}

`root` in the setup's argument is the component's own element. The seat sends a `CustomEvent` from there, with `bubbles: true` so that it goes up, and the number of the seat in `detail`.

### The hall listens {#listen}

`@seat-pick` is a listener like `@click`, on any element above the seats. Modifiers work on it too. The name is yours, in small letters with hyphens: an event of the browser never has a hyphen, so the two cannot meet.

### The type is declared once {#types}

TypeScript knows the events of the browser from `HTMLElementEventMap`. Adding yours to it types every `@seat-pick` of the project, and `event.detail.chair` no longer builds. An event that is not declared there is typed `any`, and nothing is checked.

The `satisfies SeatPick` on the other side holds the sender to the same shape.

## When to use one {#when}

| | A [callback prop](/docs/recipes/events-from-child-to-parent) | A custom event |
| --- | --- | --- |
| Reaches | The parent | Every element above |
| When nobody listens | The build stops, unless the prop is optional | Nothing happens |
| Can be heard outside Thane | No | Yes, with `addEventListener()` |

A callback prop is the first choice, because the build sees both ends of it. Take an event when several levels lie between, or when the listener is not a Thane component at all. State that several parts of a page read belongs in a [store](/docs/guide/shared-state#stores).

## Variations {#variations}

### From a web component or a library {#from-elsewhere}

A date picker that dispatches `date-selected` needs nothing special. Write `@date-selected=${…}` on its element, and declare the type in the same way. For events that a library sends through its own `on()` method, see [Use a DOM library](/docs/recipes/use-a-dom-library).

### Ask before something happens {#cancelable}

With `cancelable: true` a listener can call `event.preventDefault()`, and `dispatchEvent()` then returns `false`. The sender asks, and goes on only when nobody objects.

## Pitfalls {#pitfalls}

**It goes up, and never sideways.** A summary that stands next to the rows does not hear the seats. Listen on an element around both, or keep the picked seats in a signal that both read.

**`detail` is a reference.** A listener that changes the object in it changes the sender's object. Put values in it, or an id.

**A shadow root is a wall.** An event stops at it unless `composed: true` is set. Thane components have no shadow root, so this concerns components that you [build into custom elements](/docs/recipes/custom-elements).

**Names that differ by a letter fail in silence.** `@seat-picked` listens to an event that nobody sends. The build knows the modifiers and not the events of others, so keep the name in one place when several files use it.

## Accessibility {#accessibility}

The hall's own `<div>` has a listener and is not a control, which is fine here because the buttons in it are. Each has the full name of its seat, "Seat B3", and says with `aria-pressed` whether it is yours. The line below is a `role="status"`.
