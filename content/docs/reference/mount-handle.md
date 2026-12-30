---
title: MountHandle
description: What mount() gives back. It has the element that was mounted into, and the function that takes everything out of it again.
group: Types of thane
order: 347
since: 0.2.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/mount
  - /docs/reference/unmount
  - /docs/recipes/embed-in-a-page
  - /docs/recipes/test-a-component
---

<Signature of="MountHandle" />

An app that stays for as long as its page can ignore this. Keep the handle when somebody else decides how long the component lives: a map library, a test, the host of a widget.

## Members {#members}

| Member | Type | What it is |
| --- | --- | --- |
| `root` | `HTMLElement` | The element of the component, which is the `target`. The same for a shell, and for routes that are mounted alone |
| `destroy` | `() => void` | Stops the router if there is one, runs the hooks and cleanups, and empties the element |

`unmount(handle)` is the same as `handle.destroy()`.

## Example {#example}

A label shows prices in three ways. Each check mounts one into an element that is on no page, reads the text through `root`, and destroys it.

<Example id="api-mount-handle" />

## Caveats {#caveats}

- **The first content is there at once.** `mount()` is synchronous, so `root` holds the component's text on the next line. After a write to a signal, what reads it is up to date as well. The page of a route may arrive later, since its code and its data are loaded first.
- **The element stays after `destroy()`.** It is empty and has the class it had before.
- **It works once.** To show the component again, mount it again: its setup runs anew, with state of its own.
