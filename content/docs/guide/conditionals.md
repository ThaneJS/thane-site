---
title: Conditionals
description: Show markup only while a condition holds, with when(). Two branches, several, a value that may be missing, and what happens to hidden parts.
group: Templates
order: 110
status: built-in
since: 0.2.0
checked: 2027-01-01
errors: [THANE404, THANE414, THANE014, THANE019]
comingFrom:
  react: "`{open && <p>…</p>}` and `{open ? <A /> : <B />}` are both `when()`. The build prints the line."
  vue: "`v-if` and `v-else` are `when()`. For `v-show`, write `hidden=${!open()}`."
  svelte: "`{#if}` and `{:else}`, as a function with two or three arguments."
  solid: "`<Show>`, with the fallback as the third argument. For `<Switch>`, put a `when()` in a `when()`."
  angular: "`@if` and `@else`, once `*ngIf`. The function in the second place does what `; as user` does."
do:
  - "Pass the value: `when(open(), …)`."
  - "Take a value that may be missing in a function: ``when(user(), (u) => html`…`)``."
  - "Write a branch that is one component as its call: `when(open(), Dialog({ title }))`."
  - "Use a ternary for text: `${open() ? 'Close' : 'Open'}`."
  - "Keep an element whose state matters with `hidden=${!open()}`."
dont:
  - "Pass the signal, `when(open, …)`, unless it is an async computed."
  - "Choose between templates with `? :` or `&&`."
  - "Test a number or a text that may be `0` or `''` by itself. Compare it."
related: [/docs/guide/templates, /docs/guide/lists, /docs/guide/loading-data, /docs/reference/when, /docs/recipes/enter-and-leave]
---

Few pages show everything at once. A message appears after an error, a form gives way to a thank-you, a menu opens. The function for all of these is `when()`. Give it a condition and a template, and the template is on the page for as long as the condition is true.

<Example id="conditionals-parcel" />

## One branch, two, or several {#branches}

| Written | Shows |
| --- | --- |
| `when(open(), A)` | `A`, or nothing |
| `when(open(), A, B)` | `A`, or `B` |
| `when(sent(), A, when(sending(), B, C))` | The first that is true, or `C` |

The parcel uses the last form. The conditions are tried from the top, so put the most particular one first.

`A` and its companions are templates. Each can be written in place, be a [fragment](/docs/guide/templates#fragments) in a `const`, or be a component: `when(open(), Dialog({ title }))`. A component stands there by itself, and a template around it that holds nothing else is an error ([THANE019](/errors/thane019)). There is no limit on what is in a template, further conditions and lists included.

Between two texts you do not need any of this. A ternary is shorter, and is what the message for the state of a button usually wants: `${open() ? 'Close' : 'Open'}`.

## A value that may be missing {#narrowing}

Often the condition is the value itself: there is a next train, or there is none. Write the branch as a function, and it is handed the value:

<Example id="conditionals-next-train" />

Inside the branch `train` is known to exist, so `train.platform` needs no question mark. The branch stays the same one while the time changes from one train to another, and its texts are written again.

The function is a form of writing and is not called. It has one parameter with a plain name, and its body is the template or the component: `when(user(), (user) => Profile({ user }))`.

## Gone, or hidden {#removed-or-hidden}

What `when()` hides is taken off the page. Its elements are removed, and [its components end](/docs/guide/lifecycle), with their timers and their state. Type in both fields, then fold and unfold:

<Example id="conditionals-removed-or-hidden" />

The first field is a new one each time. The second has kept its text, because `hidden` leaves the element where it is.

Prefer `when()`. A page without the hidden parts is lighter, and nothing in them goes on working unseen. Take `hidden` where something would be lost: a half-filled form, a video that is playing, the place in a scrolled list. State that must survive can also move up, into a signal of the parent.

## While something loads {#loading}

An async computed is the exception to the rule about passing the value. Pass the computed itself, and `when()` takes a template for the first load and one for a failure. [Loading data](/docs/guide/loading-data) explains it.

## Common mistakes {#common-mistakes}

A ternary or an `&&` between templates is how JSX does it. In Thane that is an error, and the message holds the line to write:

<Example id="conditionals-ternary" />

A signal without its call is a function, and a function is always true:

<Example id="conditionals-uncalled" />

One mistake is JavaScript's own, and no build can see it. `when(count(), …)` shows nothing for `0`, and `when(name(), …)` nothing for an empty text. If those are values to show, write the comparison: `when(count() !== null, …)`.

## Limits {#limits}

- **An element leaves at once.** There is no hook that lets it fade first. [Enter and leave](/docs/recipes/enter-and-leave) shows what CSS can do.
- **The row of a list cannot be only a `when()`.** Put it inside the row's element, or filter the list.
- **There is no form for "is one of these values".** Chain two or three, and for more, work out the text or the class in a `computed()`.
- **The condition is worked out once for each use** of the parameter in the branch. If it is long, make it a `computed()`.
