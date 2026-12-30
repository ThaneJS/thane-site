---
title: Keyboard and pointer events
heading: Keyboard and pointer events in Thane
description: Drag with the mouse, a pen or a finger through one set of events, answer the arrow keys with modifiers, and listen to a shortcut for the whole page.
group: Events
order: 400
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [drag, resize, keydown, arrow keys, hotkey, shortcut, touch, mouse, pointer capture]
comingFrom:
  react: "`onPointerDown` and `onKeyDown`, with `event.key` tested in the handler."
  vue: "`@pointerdown`, and key modifiers such as `@keydown.left.prevent`."
  svelte: "`onpointerdown`, `onkeydown`, and `<svelte:window onkeydown={…} />` for the page."
  solid: "`onPointerDown` and `onKeyDown`, with `event.key` tested in the handler."
  angular: "`(pointerdown)`, `(keydown.arrowleft)`, and `@HostListener('window:keydown')` for the page."
errors: [THANE015]
related: [/docs/guide/events, /docs/recipes/keyboard-patterns, /docs/recipes/debounce-an-input, /docs/guide/lifecycle]
---

Drag the line between the two columns. Then press <kbd>Tab</kbd> until it is marked, and use the arrow keys.

<Example id="keyboard-and-pointer-events" />

Both ways end in `resize()`, which writes one signal and knows the limits.

## How it works {#how-it-works}

### Pointer events cover every device {#pointer}

`pointerdown`, `pointermove` and `pointerup` come from a mouse, a pen and a finger alike. Separate handlers for `mousedown` and `touchstart` are not needed.

`setPointerCapture()` is what makes a drag hold. From then on the divider gets the moves of that pointer, also when it runs ahead, leaves the column or leaves the window.

### End the drag on one event {#end}

A drag ends when the button is released, or when the system takes the pointer away for a gesture of its own. In both cases the browser fires `lostpointercapture`, so one handler is enough.

### Keys are modifiers {#keys}

`@keydown.left.prevent` runs for the left arrow alone, and stops the page from scrolling sideways. There are modifiers for Enter, Tab, Escape, Space, Delete and the four arrows. For any other key read `event.key` in the handler. [The full list](/docs/guide/events#modifiers) is in the guide.

| You want | Event |
| --- | --- |
| Something to happen when a button is used, in whatever way | `@click`, which the keyboard fires too |
| A drag, a drawing, a slider of your own | `@pointerdown`, `@pointermove`, `@lostpointercapture` |
| To know that a mouse is over an element | `@pointerenter` and `@pointerleave` |
| A key while an element has the focus | `@keydown` on that element |
| A key anywhere on the page | `keydown` on `window`, as below |

## Variations {#variations}

### A shortcut for the whole page {#shortcut}

No template holds the window, so this listener is added in `onMount` and taken away by `onCleanup()`:

<Example id="keyboard-and-pointer-events-shortcut" />

`isTyping()` keeps the letter K usable in a search field. It asks `composedPath()` and not `event.target`, which names the outer element when the field is inside a web component.

### A move in a list {#in-a-row}

In a `repeat()` row the pointer and key events are handled by one listener on the list, so `event.currentTarget` is the list. Read `event.target` there, or make the row a component.

## Pitfalls {#pitfalls}

**Event names are in small letters.** `@keyDown` would listen to an event that never comes. The build refuses it:

<Example id="thane015" />

**A touch scrolls unless you say otherwise.** Without `touch-action: none` in the styles, the browser takes the first move of a finger for a scroll and cancels the pointer.

**A plain `<div>` hears no keys.** `keydown` goes to the element with the focus, and a `<div>` has none until it gets a `tabindex`.

**Moves come fast.** Writing a style for each one is fine. Sending each one to a server is not, and [a throttle](/docs/recipes/debounce-an-input#throttle) thins them out.

## Accessibility {#accessibility}

Everything that can be dragged needs another way. Here `role="separator"` with a `tabindex` makes the line a control. `aria-valuenow` and the two limits let a screen reader say where it stands. Shortcuts of a single letter get in the way of people who steer by voice, so offer a setting that turns them off, or use one with <kbd>Alt</kbd>.
