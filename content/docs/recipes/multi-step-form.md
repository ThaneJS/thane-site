---
title: Multi-step form
heading: Build a multi-step form in Thane
description: The answers live in the parent, and each step is a component that writes them. Going back loses nothing, and the browser checks each step before the next.
group: Forms
order: 730
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [wizard, stepper, form steps, checkout, onboarding, next and back]
comingFrom:
  react: "`useState` or `useReducer` above the steps, or one React Hook Form with a `FormProvider`."
  vue: "A `reactive` object above the steps, given down with `provide()`."
  svelte: "A `$state` object above the steps, passed as a prop."
  solid: "A `createStore` above the steps, passed as a prop."
  angular: "One `FormGroup` with a group for each step, or the stepper of Angular Material."
related: [/docs/guide/forms, /docs/recipes/form-validation, /docs/recipes/state-machine, /docs/recipes/save-on-the-device]
---

Book the attic for three nights. On the second step go back, change your mind, and come forward again.

<Example id="multi-step-form" />

Everything you wrote is still there, although the first step was gone in between.

## How it works {#how-it-works}

### The answers are above the steps {#answers-above}

A step that is not shown does not exist, and neither would signals that it made. `createStay()` makes them in the parent, one for each answer. Each step gets the whole `stay` as a prop and binds its fields to it, `bind:value=${props.stay.nights}`.

Because `createStay()` is a function, two booking forms on one page do not share a guest.

### A number says where you are {#step}

`step` counts from zero. The `when()` shows the component for it, and the list on top marks it. Three steps in a row need no more than that. When a step is skipped for some visitors, or the way splits, make the steps [a state machine](/docs/recipes/state-machine).

### One form, and one submit {#one-form}

Only the fields of the present step are in the page. The button **Next** submits the form, so the browser checks this step's `required`, `min` and `type="email"`, and stops there. On the last step the same submit books the room.

**Back** is a `type="button"`. Without that it would submit the form, and nobody could go back from an empty field.

### Nothing is sent before the end {#send}

`book` is an [action](/docs/guide/saving-data) that reads the signals and sends them together. If it fails, the review stays with the message below it, and **Back** leads to whatever has to change.

## Variations {#variations}

### Survive a reload {#keep}

A long form deserves a draft on the device. An effect in the parent can write the answers on each change, and `createStay()` can start from what it finds. [Save on the device](/docs/recipes/save-on-the-device) has the code. Leave card numbers and passwords out of it.

### A step in the address {#in-the-address}

With `?step=2` as a [search parameter](/docs/recipes/filters-in-the-url), the Back button of the browser goes one step back, which is what most people expect of it. Check on arrival that the steps before are filled in, and send the visitor to the first that is not.

### Your own messages {#messages}

For rules that HTML has no attribute for, put `novalidate` on the form and use the [validation recipe](/docs/recipes/form-validation), with the problems of the present step only.

## Pitfalls {#pitfalls}

**Signals inside a step are lost with it.** A half-open list or a search text may go. An answer may not, so keep it above.

**Hiding steps with CSS stops the form.** The browser checks fields that nobody can see, finds one empty, and cannot show where. The button then seems dead.

**Late questions cost the most.** If a room cannot be had for these nights, say so on the first step and not after the address.

## Accessibility {#accessibility}

A new step replaces the fields under the visitor's hands, so `go()` moves the focus to the heading of the step. It has `tabindex="-1"`, which lets a script put the focus there and leaves it out of the <kbd>Tab</kbd> order. A screen reader then reads where it is. The list marks the present step with `aria-current="step"`, and not by weight alone.
