---
title: Accessibility
heading: Accessible components
description: Labels, states, announcements and focus in components that work with a keyboard and a screen reader. What HTML does, and what is left to you.
group: Quality and shipping
order: 240
status: pattern
since: 0.2.0
checked: 2026-12-27
errors: [THANE006]
keywords: [a11y, ARIA, screen reader, keyboard, focus, landmarks, live region]
comingFrom:
  react: "The same attributes, spelt as in HTML: `for` and `tabindex` in place of `htmlFor` and `tabIndex`. There is no `useId()`."
  vue: "The same attributes. The warnings of `eslint-plugin-vuejs-accessibility` have no equivalent in the check."
  svelte: "The same attributes. The compiler's `a11y` warnings have no equivalent in the check."
  solid: "The same attributes. There is no `createUniqueId()`."
  angular: "`[attr.aria-expanded]` is written `aria-expanded=${…}`. The CDK's `FocusTrap` and `LiveAnnouncer` have no equivalent."
do:
  - "Use the element that exists for the job: `button`, `a`, `label`, `dialog`, `details`."
  - "Bind a state such as `aria-expanded=${open()}` to the signal that the page follows."
  - "Announce what appears with `role=\"status\"`, and an error with `role=\"alert\"`."
  - "Move the focus when the element that had it goes away."
dont:
  - "Put a click handler on a `div`."
  - "Count on a component called `Header` to be a landmark. Write the `<header>` in its template."
  - "Give two instances of one component the same `id`."
  - "Show a problem by its colour alone."
related: [/docs/recipes/manage-focus, /docs/recipes/announce-changes, /docs/recipes/keyboard-patterns, /docs/recipes/trap-focus, /docs/recipes/modal]
---

A template is HTML, so what makes a page accessible there makes it so here. A framework adds one difficulty: the page changes without being loaded again. Someone who sees it notices, and someone who listens to it does not unless you say so.

<Example id="accessibility" />

Press the button with an empty field. The message is read out, the field is marked as invalid, and the two are tied together. A screen reader therefore repeats the message when you come back to the field. All of it follows one computed, `shown`, as the text on the screen does.

Nothing in Thane is made for this page, which is why it is called a pattern. There is also no rule in the check that looks for a missing label.

## Begin with the right element {#elements}

A `<button>` takes the focus, answers to Enter and Space, and is called a button by a screen reader. A `<div>` with a click handler does none of it. A link, a checkbox, a `<details>` and a `<dialog>` bring as much with them.

Two things are peculiar to components. Each has an element of its own, such as `<product-card>`, and that element means nothing to a screen reader. That is right for most. Where a meaning is needed, write the element inside the template.

The other is about names. A component called `Header` is mounted in `<header->`, with a hyphen, and not in the browser's `<header>`. Its template still needs a `<header>`, `<nav>` or `<main>` for the page to have its landmarks.

## Names and descriptions {#names}

Every field has a label, tied to it by `for` and `id`, or by standing inside it. A button with only an icon gets an `aria-label`. In a list, put the row's own name into it: "Remove Home to work" says more than "Remove", eight times over.

An `id` has to be the only one on the page. A component that is used twice therefore takes it as a prop, or builds it from one. Thane has no function that invents ids.

## States {#states}

What a sighted person reads from an arrow or a colour needs an attribute. Bind it to the same signal as the change on the page, and the two cannot part:

<Example id="accessibility-disclosure" />

`aria-expanded=${open()}` writes `true` and `false` as words, as ARIA asks for. The element that `aria-controls` names stays on the page when it is empty, so the id always leads somewhere.

## Say what has changed {#announcements}

A filter that shortens a list, a save that has worked: the change is somewhere on the page, and the focus is elsewhere. An element with `role="status"` is read out when its text changes, as soon as the reader has finished its sentence:

<Example id="accessibility-status" />

The element has to be there before its text changes. One that arrives together with its message is not read by every screen reader. So the `role="status"` stays, and the `${…}` is inside it.

`role="alert"` interrupts, and is announced when it appears too. Keep it for what went wrong. [Announce changes](/docs/recipes/announce-changes) has more.

## Keep the focus somewhere {#focus}

When the element with the focus is removed, the browser puts the focus on the body. With a keyboard you would then start again at the top of the page. Send it to a sensible place yourself:

<Example id="accessibility-focus" />

`tabindex="-1"` lets a heading be focused by code, and keeps it out of the Tab order. The heading holds the new number, so moving there tells the result as well.

A change of page is the same case on a larger scale. The router swaps the page, sets the title and the scroll position, and leaves the focus where it was. Move it to the new heading in the page's `onMount`, as [Manage focus](/docs/recipes/manage-focus) shows. The links to the present page are marked with `aria-current` when the entry calls `markActiveLinks()`.

## Check it {#checking}

Put the mouse away and use the page with Tab, Enter, Space, Escape and the arrows. Then listen to it, with VoiceOver or NVDA. Tools such as axe find missing names and low contrast, and run in [an end-to-end test](/docs/recipes/end-to-end-tests).

## Common mistakes {#common-mistakes}

Attributes are HTML's here, and React's names for them are not known. `htmlFor` would give a label that belongs to nothing, and the build says so:

<Example id="accessibility-html-for" />

What no build can see is a page that looks right and is not. A placeholder is no label, since it goes when you type. A `<div class="button">` cannot be reached with Tab.

## Limits {#limits}

- **The check has no rules for accessibility.** Use axe or a linter for HTML beside it.
- **There are no ready-made widgets.** Menus, tabs and dialogs are yours to write. [Keyboard patterns](/docs/recipes/keyboard-patterns) and [Modal](/docs/recipes/modal) are places to start.
- **The bar of a loading page has a name, "Loading",** and it is in English. Set `label` in the `loading` entry of your route table when the app is in another language.
