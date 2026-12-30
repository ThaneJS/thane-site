---
title: Open a modal
heading: Open a modal in Thane
description: Put the browser's dialog element in a component and mount it while there is something to ask. Escape, the focus and the layer above are its work.
group: Overlays
order: 1100
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [dialog, popup, confirm, lightbox, showModal, overlay]
comingFrom:
  react: "`createPortal` into `document.body`, or a ref to a `<dialog>` with `showModal()` in `useEffect`."
  vue: "`<Teleport to=\"body\">` around the dialog, usually with a `<Transition>`."
  svelte: "A `<dialog>` with `bind:this`, and `$effect` to call `showModal()`."
  solid: "`<Portal>` with a `<Show>` inside it."
  angular: "`MatDialog` or the `Dialog` service of the CDK, and its `afterClosed()`."
related: [/docs/recipes/trap-focus, /docs/recipes/render-outside-the-parent, /docs/guide/element-refs, /docs/guide/saving-data]
---

Cancelling a room cannot be undone, so the app asks first. The question is a `<dialog>`, opened as a modal, and the list behind it is out of reach until there is an answer.

<Example id="modal" />

Open it with the keyboard and press Escape: the focus is back on the button you came from.

## How it works {#how-it-works}

### The signal holds what is being asked about {#the-signal}

`cancelling` is the booking, or `null` when nobody is asking. `when()` mounts the dialog while there is one, and gives the booking to its branch. A separate `isOpen` could disagree with it, so there is none.

### `showModal()` in `onMount` {#show-modal}

The ref has its element once the template is on the page, which is when `onMount` runs. `showModal()` puts the dialog in the browser's top layer, above every `z-index`. It makes the rest of the page inert, and it moves the focus in.

### Three ways out, and one answer {#ways-out}

Both buttons are in a `<form method="dialog">`, which closes the dialog and keeps the `value` of the button as its `returnValue`. Escape closes it too. A click on the backdrop arrives at the `<dialog>` itself, and `@click.self` lets only that one through.

All of them end in the `close` event. The component calls `onClose` there and nowhere else, so its parent hears one answer whichever way the user went.

## Variations {#variations}

### Save before it closes {#save-before-it-closes}

A form that is sent somewhere should stay until the answer is in. Here the dialog stays mounted, an `action()` does the saving, and `close()` is its last line. When the save fails that line is never reached.

<Example id="modal-that-saves" />

`save.error()` is shown inside the dialog, next to the field it is about. While it saves, the button says so and cannot be pressed twice.

### Ask from anywhere {#ask-from-anywhere}

When ten pages ask the same kind of question, keep the question in a store and mount one `ModalDialog` in the shell. The [toast recipe](/docs/recipes/toast) is built that way: a function that any file can call, and one component that shows what is in the signal.

## Pitfalls {#pitfalls}

**Close first, unmount second.** Set the signal to `null` in the button's own handler, and an open dialog is taken off the page. The browser then gives the focus back to nobody, and it ends up on `<body>`. Close the dialog, and clear the signal when `close` has fired.

**The `open` attribute is not a modal.** `<dialog open>` shows the box in the flow of the page. Nothing behind it is inert, and there is no backdrop.

**A dialog that is used twice remembers.** In Firefox and Safari, Escape leaves the `returnValue` of the time before, so an old `confirm` counts as a new one. The first example mounts a new dialog for each question. If you keep one, set `dialog.el.returnValue = ''` before you open it.

**Enter presses the first button.** In a text field, the Enter key acts for the first submit button of the form. Put the one you mean first, or give the others `type="button"`.

**The page behind still scrolls.** Where that is a nuisance, a global stylesheet can hold it still:

```css title="src/global.css"
:root:has(dialog:modal) {
  overflow: hidden;
}
```

## Accessibility {#accessibility}

- `aria-labelledby` points at the heading, so a screen reader says the question as the dialog opens. No `role` or `aria-modal` is needed: `showModal()` implies both.
- `autofocus` is on "Go back". With a question about something that cannot be undone, the answer under your finger should be the harmless one.
- The browser returns the focus to the opener. When the opener is gone, as it is after a booking is cancelled, that is your job: the example focuses the heading of the list, which has `tabindex="-1"`.
- The fade is inside `@media (prefers-reduced-motion: no-preference)`.
