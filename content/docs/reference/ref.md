---
title: ref
heading: ref()
description: Gives you one element of the template, for what a binding cannot do, such as moving the focus, opening a dialog or measuring.
group: API of thane
order: 160
since: 0.3.0
checked: 2026-12-27
errors: [THANE016]
related:
  - /docs/guide/element-refs
  - /docs/recipes/manage-focus
  - /docs/recipes/modal
  - /docs/guide/lifecycle
  - /docs/guide/typescript
---

<Signature of="ref" />

Some things an element does only when it is asked: `focus()`, `showModal()`, `play()`. For these you need the element itself. Make a `ref()` in the setup, put it alone in the element's tag, and the element is in its `el`.

There is no string to match and no search through the page. The type is checked against the tag, so a `ref<HTMLInputElement>()` on a `<select>` is a type error.

## Parameters {#parameters}

None. Name the type of the element between the angle brackets. Without one, it is `HTMLElement`.

## Returns {#returns}

A [`Ref<T>`](#type-ref).

## Example {#example}

<Example id="api-ref" />

## Usage {#usage}

### Open a dialog {#a-dialog}

The browser's `<dialog>` keeps the focus inside, closes with Escape and gives back the button that was pressed. What it wants from you is one call.

<Example id="api-ref-dialog" />

### Measure, or hand it to a library {#measure}

The element is there from `onMount` on. That is the place to give it to an observer, a map or an editor, and `onCleanup()` beside it is the place to take it back.

<Example id="api-ref-measure" />

## The type Ref {#type-ref}

<Signature of="Ref" />

| Member | What it is |
| --- | --- |
| `el` | The element. `null` before the template is on the page, and while the `when()` around it shows something else |

The type leaves the `null` out, since nearly every read is in a handler or in `onMount`, where the element is there. Write the type yourself for a function that takes a ref:

<Example id="api-ref-helper" />

Pass the ref and not its `el`. The function then finds the element at the moment it runs.

## Caveats {#caveats}

- **In the setup there is no element yet.** The template is made after the setup has returned. Read `el` in `onMount`, in a handler or later.
- **It is not a signal.** Nothing is told when the element comes or goes, so an effect does not follow `el`.
- **In a `when()` the element is a new one each time.** Read `field.el` where you need it, and do not keep it in a variable.
- **Leave what a binding covers to the binding.** A text that is written through a ref is overwritten at the next change of the template.
- **For a child component, take a prop.** A ref goes into the tag of an element, and a component's call has no tag.

## Common mistakes {#common-mistakes}

A ref is one element. In a row there are as many as the list has items, so the row becomes a component with a ref of its own:

<Example id="api-ref-row" />
