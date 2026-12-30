---
title: Forms
heading: Forms and two-way binding
description: "Tie fields to signals with bind:value and bind:checked. Text, numbers, dates, selects, radio buttons, groups, submitting, and fields that start loaded."
group: Templates
order: 140
status: built-in
since: 0.3.0
checked: 2026-12-27
errors: [THANE017, THANE009]
keywords: [two-way binding, controlled input, bind:value, v-model, checkbox, select, radio]
comingFrom:
  react: "A controlled input: `value` with `onChange`, or `defaultValue` with a ref. `bind:value` is both halves at once."
  vue: "`v-model`, without its modifiers. Trim or convert the text where you read the signal."
  svelte: "`bind:value` and `bind:checked`. There is no `bind:group`: a group compares and writes one signal."
  solid: "A `value` attribute with an `onInput` handler, which also works here."
  angular: "`[(ngModel)]`, or a `FormControl`. There is no form object: each field has a signal."
do:
  - "Hold each field in a signal of its own, and read the signals when the form is sent."
  - "Use `bind:value` for text, dates and selects, and `bind:checked` for a checkbox."
  - "Give radio buttons one signal, which each compares and writes."
  - "Start a field from loaded data with `linked()`."
dont:
  - "Bind a number with `bind:value`: the value of a field is text."
  - "Write `bind:checked` on a radio button."
  - "Put the text of a textarea between its tags."
  - "Call `form.reset()`: it changes the fields and leaves the signals."
related: [/docs/recipes/form-validation, /docs/recipes/file-input, /docs/recipes/multi-step-form, /docs/guide/linked-state, /docs/guide/saving-data]
---

A form field keeps a value of its own, and your code wants the same value in a signal. Keeping the two equal takes an attribute in one direction and a handler in the other. `bind:` writes both.

<Example id="forms" />

The sentence at the bottom reads the signals and not the fields. Set a signal from anywhere else, and the field shows that too.

## Which binding for which field {#fields}

| Field | What to write | The signal holds |
| --- | --- | --- |
| Text, email, password, search, URL, phone | `bind:value` | a string |
| Textarea | `bind:value` | a string |
| Date, time, month, colour | `bind:value` | a string such as `2027-01-12` |
| Select | `bind:value` | the `value` of the chosen option |
| Checkbox | `bind:checked` | a boolean |
| Number, range | `value` and `@input` | a number |
| Radio buttons | `checked` and `@change` | one value for the group |
| Several checkboxes for one list | `checked` and `@change` | an array |
| Select with `multiple` | `selected` on each option, and `@change` | an array |
| File | [a recipe of its own](/docs/recipes/file-input) | the chosen file |

A binding is an attribute and a listener in one. For text it writes at every keystroke, and for a select or a checkbox when the choice is made. You can have a handler for the same event beside it. The handler runs second, so it finds the new value in the signal.

## Numbers {#numbers}

What a browser gives as `value` is text, for a number field as well. Its `valueAsNumber` is the number, so a number is read by a handler:

<Example id="forms-number" />

Empty the price to see why `set` is there. An empty number field gives `NaN`, and a total of `NaN` euros helps nobody. A range always has a value, and needs no such care.

## Radio buttons {#radio-buttons}

A group of radio buttons is one choice, so it is one signal. Each button asks whether the signal holds its value, and writes it when chosen:

<Example id="forms-radio" />

The type of the signal lists the choices. A misspelt `way('curier')` does not compile, and neither does a comparison with a value that the signal never has.

## Several checkboxes {#checkbox-group}

A checkbox that stands for one entry of a list works in the same way, with `includes()` as its question:

<Example id="forms-checkbox-group" />

For a select with `multiple`, put the same question into `selected` on each option. Then read all of them on a change: `Array.from(e.currentTarget.selectedOptions, (option) => option.value)`.

## Sending the form {#submit}

Listen to `submit` on the form, and not to a click on its button. Enter in a field then works too. `.prevent` keeps the browser from loading a new page:

<Example id="forms-submit" />

`required`, `maxlength`, `min` and `type="email"` are checked by the browser before the event comes. With an empty field there is no `submit`, and `book` does not run. When you want messages of your own, see [Form validation](/docs/recipes/form-validation).

To empty the form, write the signals. The browser's own `form.reset()` changes the fields without an `input` event, so the signals would keep what was typed.

`book` changes state on the page. When it has to reach a server, make it [an action](/docs/guide/saving-data), which knows whether it is running and whether it failed.

## Fields that start from other state {#starting-value}

An edit form begins with what is stored. A plain signal takes that value once, and is then wrong for the next record. A `linked()` signal starts again when its source changes:

<Example id="forms-loaded" />

Type into the field and choose the next contact: the text goes, and the other number is there. Loaded data works in the same way: `linked(() => user()?.phone ?? '')` is empty until the user is there.

## Common mistakes {#common-mistakes}

Two radio buttons and two signals look tidy. The browser tells a page which button was chosen, though, and never which one lost its mark, so both signals would end up `true`:

<Example id="forms-radio-bind" />

A signal of a number does not fit a binding, whose value is always text:

<Example id="forms-number-bind" />

A binding and a `value=${…}` on one field is `THANE009`, as both say what the field shows.

## Limits {#limits}

- **There is no form object.** Nothing collects the values, the touched fields or the errors of a form for you. Signals and a `computed()` do, and [Multi-step forms](/docs/recipes/multi-step-form) shows a larger one.
- **`bind:` knows two names,** `value` and `checked`. Anything else is `THANE017`.
- **A refused change stays in the field.** When a handler leaves the signal as it was, nothing is written back, because nothing changed. Write the old value into `e.currentTarget.value` yourself.
- **A `computed()` cannot be bound,** because it cannot be written.
