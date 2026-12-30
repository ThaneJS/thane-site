---
title: Form validation
heading: Validate a form in Thane
description: One computed holds what is wrong with each field. Show it when a field is left, put the focus on the first mistake, and let the server have the last word.
group: Forms
order: 700
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [validation, required, error message, aria-invalid, schema, Zod, React Hook Form, VeeValidate]
comingFrom:
  react: "React Hook Form or TanStack Form, or `useActionState` with a schema."
  vue: "VeeValidate or Vuelidate, often with a schema."
  svelte: "The `form` remote function of SvelteKit, Superforms, or the browser's own checks."
  solid: "Modular Forms or TanStack Form, or a store with the errors."
  angular: "`Validators` in reactive forms, or the schema of signal forms."
related: [/docs/guide/forms, /docs/recipes/async-validation, /docs/recipes/multi-step-form, /docs/guide/saving-data]
---

Leave the name empty and move on, or press the button straight away. Then ask for nine guests.

<Example id="form-validation" />

The first two are found on the page. The table for nine is refused by the server, because only the server knows the tables.

## How it works {#how-it-works}

### One computed for what is wrong {#problems}

`problems` maps the name of each field to a sentence, or to an empty text when all is well. It reads the signals of the fields, so it is right after each letter. A rule about two fields, such as an end after a start, goes in the same place.

### Know it at once, say it later {#visited}

A field is wrong from the start, because it is empty. Nobody wants to be told so before they have begun. `visited` collects the fields that have been left, and `shown()` gives a sentence for those only. From then on the sentence goes as soon as the field is right, without waiting for a second look.

### Submit visits everything {#submit}

The button works at all times. A submit marks each field as visited, and puts the focus on the first with `aria-invalid="true"`. It can look for that on the next line, since the page has followed the signal by then. Only a form without mistakes is sent.

`novalidate` on the form turns the browser's own bubbles off, so that nobody gets two messages.

### The server answers for itself {#server}

`book` is an [action](/docs/guide/saving-data). What the server refuses is in `book.error()`, and is shown below the form with what was typed still in it.

## Variations {#variations}

### Let the browser do it {#native}

For one or two fields the attributes of HTML are enough, and the browser has the messages in the visitor's language:

<Example id="form-validation-native" />

`submit` fires only when `required` and `type="email"` are satisfied. The `:user-invalid` style waits until the visitor has been in the field, as `visited` does by hand.

### A schema {#schema}

If the server has a schema for the same data, use it here too. Call its safe form in `problems`, with Zod `schema.safeParse(…)`, and turn the list of issues into a sentence for each field. The rest of the recipe stays, and the two sides cannot disagree.

### A field that asks the server {#ask-the-server}

Whether a name is still free takes a request for each try. [Async validation](/docs/recipes/async-validation) shows how to do it without a race.

## Pitfalls {#pitfalls}

**A disabled button explains nothing.** Someone who cannot press "Book" has to guess which field is meant. Leave it enabled, and answer the press.

**Check on the server all the same.** The rules on the page are a help for the visitor. Anybody can send a request without it.

**Be generous with addresses and names.** The rule for the email asks for something, an @, and a dot in what follows. Stricter patterns refuse addresses that exist. Names have spaces, accents and hyphens, and may be one word.

**A number field gives a string.** `bind:value` on a text field writes text, so the example turns it into a number where it checks and where it sends. [Forms](/docs/guide/forms#numbers) has the choices.

## Accessibility {#accessibility}

Each `<input>` has a `<label>`, and `aria-describedby` points to its sentence, so a screen reader reads both when the field gets the focus. The mistake is said in words, beside the red border. `autocomplete` lets the browser fill in name and address, which also helps people who find typing hard.
