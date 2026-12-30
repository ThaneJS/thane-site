---
title: unmount
heading: unmount()
description: Destroys what a mount() put on the page. Hooks and cleanups run, the element is emptied, and the element itself stays.
group: API of thane
order: 212
since: 0.2.0
checked: 2026-12-27
errors: [THANE428]
related:
  - /docs/reference/mount
  - /docs/reference/mount-handle
  - /docs/guide/lifecycle
  - /docs/recipes/use-a-dom-library
---

<Signature of="unmount" />

Most components never meet it: a `when()` that turns false or a row that leaves a list destroys them. The ones you mounted yourself are yours to take away again. They stand in an element that something else looks after, such as the popup of a map or a cell of a table library.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `handle` | `MountHandle` | What `mount()` gave back |

## Returns {#returns}

Nothing. `unmount(handle)` and `handle.destroy()` are the same call.

## Example {#example}

<Example id="api-unmount" />

The map knows nothing of Thane. It hands over an empty popup and takes a function that clears it. Open a second harbour and the count stays at one, because closing the first popup ran `unmount()`.

## Usage {#usage}

### A dialog made on demand {#dialog}

A function that opens any component in a dialog mounts it, and destroys it when the dialog closes. The element was made by the function, so the function removes it.

<Example id="api-component-dialog" />

### A component for a moment {#for-a-moment}

A check or a print view may want the text of a component and nothing else. Mount it into an element that is on no page, read it, and destroy it.

<Example id="api-mount-handle" />

## Caveats {#caveats}

- **The target stays in the page,** empty and with the class it had before. Remove it yourself when you made it.
- **The order is fixed.** The router stops, if there is one. Then children go before their parents, `onDestroy` runs before the cleanups of `onCleanup()`, and the content is removed.
- **State in a module survives.** A signal that was made outside the component keeps its value for the next mount.

## Common mistakes {#common-mistakes}

A component that is destroyed cleans up what `onCleanup()` registered. A function returned from `onMount` or from an effect is never called:

<Example id="thane428" />
