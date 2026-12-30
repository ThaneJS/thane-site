---
title: Events
heading: Handling events
description: Run code on a click, a key or a submit. The forms a handler takes, what the event is typed as, modifiers, handlers in lists, and events of the window.
group: Templates
order: 130
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE414, THANE015]
comingFrom:
  react: "`onClick={…}`. In Thane the event is the browser's own, and `@change` waits until the field is left."
  vue: "`@click` with the same modifiers, among them `.prevent` and `.enter`. The value stands in `${…}`."
  svelte: "`onclick={…}`. The modifiers of the older `on:click|preventDefault` are written `@click.prevent`."
  solid: "`onClick` and `on:click`. Handlers in a list are delegated here as well."
  angular: "`(click)=\"save()\"`. The event is the argument of a function, and there is no `$event`."
do:
  - "Write what should happen as an expression, `@click=${open(true)}`, or give a function."
  - "Use `.prevent`, `.stop` and the key modifiers in place of the first lines of a handler."
  - "Read the field from `e.currentTarget`, which is typed as the element."
  - "Listen to the window in `onMount`, and stop in `onCleanup()`."
dont:
  - "Write `onclick=`, `onClick=` or `on:click=`."
  - "Give a signal as the handler, `@input=${query}`."
  - "Call a function that returns the handler, `@click=${makeHandler(id)}`."
  - "Use `e.currentTarget` in a list row to find the row's element."
related: [/docs/guide/forms, /docs/recipes/keyboard-and-pointer-events, /docs/recipes/custom-events, /docs/recipes/events-from-child-to-parent, /docs/reference/rules-templates]
---

A click, a key press, a form that is sent: whatever a visitor does reaches your code as an event of the browser. In a template you listen with `@` and the event's name, on the element where it happens.

<Example id="events" />

Four buttons, and three ways to say what they do. **Fewer** and **More** hold the write itself, **Hold them** names a function, and **Let them go** has an arrow function.

## An expression, or a function {#handlers}

The build looks at the form of what you wrote, and decides from it what the event runs:

| You write | On the event |
| --- | --- |
| `@click=${seats(seats() + 1)}` | The expression runs |
| `@click=${hold}` | `hold` is called, with the event as its argument |
| `@click=${() => held('')}` | The arrow function is called, with the event as its argument |

An expression in `@click` is not run when the page is drawn. That sets it apart from a `${…}` anywhere else, and from JSX, where the same text would call the function at once.

The event's name is the browser's own, in lower case: `@input`, `@pointerdown`, `@animationend`. There is no list of supported ones, so [custom events](/docs/recipes/custom-events) work as well.

## Reading the event {#the-event}

A function gets the browser's event object, without a wrapper around it. The check knows its type from the name of the event and from the tag:

<Example id="events-the-event" />

In `@input` the parameter's `currentTarget` is an `HTMLInputElement`, so `valueAsNumber` is there and typed. In `@keydown` it is a `KeyboardEvent`. For text you seldom need either, since [`bind:value`](/docs/guide/forms) does the reading and the writing.

Which of the two events of a field to take is a matter of when. An `input` event comes with every keystroke. A `change` event waits until the field is left, or until a choice is made in a select or a checkbox.

## Modifiers {#modifiers}

Many handlers begin by stopping the browser or by asking which key it was. A modifier after the event's name says the same, and leaves an expression where a function was needed:

<Example id="events-modifiers" />

| Modifier | What it does |
| --- | --- |
| `.prevent` | Calls `event.preventDefault()` first, so that a form is not sent or a link not followed |
| `.stop` | Calls `event.stopPropagation()` first, so that the elements around it hear nothing |
| `.self` | Runs only when the event happened on the element itself, and not on one inside it |
| `.enter` `.tab` `.delete` `.esc` `.space` `.up` `.down` `.left` `.right` | Runs only for that key. `.delete` is Backspace as well, and `.escape` is another name for `.esc` |
| `.once` | Runs a single time, then the listener is gone |
| `.passive` | Promises not to prevent the default, so that scrolling need not wait |
| `.capture` | Runs on the way down, before the handlers of the elements inside |

They combine in any order. Two keys mean either of them: `@keydown.enter.space=${open(true)}`. The conditions are looked at first, so `@keydown.enter.prevent` leaves all other keys alone.

For a letter or for Ctrl there is no modifier. Write a function and look at `e.key` and `e.ctrlKey`, as in [Keyboard and pointer events](/docs/recipes/keyboard-and-pointer-events).

## Events in a list {#in-a-list}

In a `repeat()` row a handler can use the row's own item. There is no index to look up and no `data-id` to read back:

<Example id="events-in-a-list" />

Six buttons would mean six listeners, and a table with a thousand rows many more. The list has one instead, on the element around the rows, and it finds out which row was meant. That is called delegation, and you write nothing for it.

It shows in one place: there, `e.currentTarget` is the list's container. The element that was clicked is `e.target`, and its row is `target.closest('li')`.

A handler gets a listener of its own when it could not work from outside. That is so for `.stop`, `.self`, `.once`, `.passive` and `.capture`, for events that do not bubble such as `focus` and `mouseenter`, and for custom events.

## The window and the document {#window}

A template can only listen to its own elements. For a resize, a scroll of the page or a key anywhere, add the listener in `onMount`:

<Example id="events-window" />

The two halves belong together. Without `onCleanup()` the listener would outlive the component, and measure for a page that has gone.

## Common mistakes {#common-mistakes}

A signal is a function, so it looks like a handler. It would be called with the event and store it:

<Example id="events-signal-as-handler" />

Next, an expression that chooses between two handlers. It runs on the click and gives a function, which nobody calls:

<Example id="events-returned-handler" />

Browsers have no modifiers, so a misspelt one could only be ignored. The build knows the names, and refuses the rest:

<Example id="events-unknown-modifier" />

## Limits {#limits}

- **A handler's parameter has no type in the editor.** An editor sees plain TypeScript, where it is `any`. The check types it, so a wrong use is reported there and not while you type. Write `(e: KeyboardEvent) => …` when you want completion.
- **A custom event is typed `any`** until you [declare its type](/docs/recipes/custom-events#types), as the browser's type library does not know it.
- **There is no event bus and no `emit()`.** A child calls [a function that it was given](/docs/recipes/events-from-child-to-parent), or both use a [store](/docs/guide/shared-state#stores).
- **`.passive` with `.prevent` does not build,** because a passive listener cannot prevent anything.
