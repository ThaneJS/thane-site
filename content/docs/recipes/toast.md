---
title: Show a toast
heading: Show a toast in Thane
description: A store that any file can call, and one component in the shell that shows the messages, waits while someone reads them, and offers a way back.
group: Overlays
order: 1110
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [notification, snackbar, message, undo, status message]
comingFrom:
  react: "A context with a reducer and a `ToastProvider`, or a library such as `sonner` or `react-toastify`."
  vue: "A Pinia store or a plugin with `app.config.globalProperties.$toast`, and `<TransitionGroup>`."
  svelte: "A `writable` store or a `$state` array in a module, shown by one component in the layout."
  solid: "`createStore` in a module, `<For>` in a `<Portal>`."
  angular: "`MatSnackBar.open()`, or a root service with a signal."
related: [/docs/guide/shared-state, /docs/recipes/announce-changes, /docs/recipes/enter-and-leave, /docs/recipes/undo-and-redo]
---

Something worked, and the user should hear of it without being stopped. Add two teas, then hover over a message or tab into it: it stays for as long as you are there.

<Example id="toast" />

## How it works {#how-it-works}

**The store is a list and two functions.** `showToast()` is imported wherever there is something to say: a component, an `action()`, another store. The file exports the list as a `ReadonlySignal`, so messages come and go through those functions alone.

**`Toaster` is mounted once,** in the shell of the app. In an app with routes that is the component with the `<router-outlet>`, and a message outlives the page that sent it.

**Each card has its own clock.** The `effect()` starts a timer, and `onCleanup()` stops it: when `held` changes, and when the card leaves. Six seconds begin again after the pointer or the focus has gone.

**Undo undoes one thing.** It takes this tea out of the basket as it is now. The tempting shortcut is to keep the old basket and put it back, and that also throws away whatever was added since.

## Variations {#variations}

### A message that has to be dealt with {#errors}

An error should not go away by itself. Leave the timer out for it, and give the card `role="alert"`, which interrupts what a screen reader is saying. Better still, show the error where it happened: `save.error()` of an `action()` belongs beside the button that was pressed.

### At most three at a time {#at-most-three}

In `showToast()`, write `shown([...shown().slice(-2), toast])`. The oldest makes way, and nobody reads a tower of eight.

### Leave with a movement {#leave-with-a-movement}

The cards slide in and are gone at once. [Enter and leave](/docs/recipes/enter-and-leave) has the pattern for a row that fades before it is removed.

## Pitfalls {#pitfalls}

- **Keep the region on the page.** Screen readers follow a `role="status"` that they have met. One that arrives together with its first message is often passed over, so `Toaster` renders its empty `<div>` from the start.
- **Do not put anything in a toast that is found nowhere else.** People who look away for six seconds miss it. The basket shows its count as well.
- **A form in the top layer covers it.** An open modal `<dialog>` lies above every `z-index`, and makes the toasts behind it inert. Say what happened in the dialog, or close it first.

## Accessibility {#accessibility}

`role="status"` waits for a pause and then reads the message. With `aria-atomic="false"` only the new one is read, and not the whole pile again.

A toast never takes the focus. Those who tab into it stop its clock, and when they press a button the card returns the focus to where it came from. "Undo" is also a promise: whoever needs longer than six seconds should find another way to take the tea out, on the page of the basket.
