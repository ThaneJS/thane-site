---
title: Template syntax
description: Every binding and marker of a Thane template on one page, with what each takes, what it does, and where to read more.
order: 10
checked: 2026-12-27
keywords: [html, bind, class toggle, event modifiers, directives, interpolation, whitespace, slot]
related:
  - /docs/guide/templates
  - /docs/guide/events
  - /docs/guide/forms
  - /docs/reference/cheat-sheet
  - /errors
---

A template is an `html` tagged template literal. Its text is HTML, and each `${…}` in it is a TypeScript expression whose meaning comes from where it stands. Import what you use from `thane`, under its own name:

```ts unchecked="one import line, which does nothing alone"
import { css, html, ref, repeat, when } from 'thane';
```

| Where the `${…}` stands | What it is | Section |
| --- | --- | --- |
| Between two tags: `<p>${name()}</p>` | Content | [Content](#content) |
| After an attribute's name: `src=${photo()}` | An attribute | [Attributes](#attributes) |
| After `class:name=` | A class that comes and goes | [Classes and styles](#classes-and-styles) |
| After `@event=` | A handler, or an expression that runs on the event | [Events](#events) |
| After `bind:value=` or `bind:checked=` | A signal that the field shows and writes | [Fields](#fields) |
| Alone in a tag: `<input ${field}>` | A ref | [Element refs](#element-refs) |

## Content {#content}

<Example id="template-syntax-content" />

| Write | It shows |
| --- | --- |
| `${count()}` | The signal's value. Only this text node is written when the signal changes |
| `${price() * quantity()}` | The result, which follows both signals |
| `${total()}`, where `total` is a function | The result. The binding follows the signals the function reads |
| `${name() ?? 'Guest'}` | The fallback for `null` and `undefined` |
| `${open() ? 'Open' : 'Closed'}` | One of two texts. Between two templates, write [`when()`](#conditionals) |
| `${PriceTag({ pence: 800 })}` | A child component. One without required props is called `${PriceTag()}` |
| `${advice}`, where ``const advice = html`…` `` | A fragment: the template of the `const`, written in place |
| `${props.body}`, where the prop is a `Fragment` | A slot: markup that the parent passed |
| `${when(…)}` and `${repeat(…)}` | [Conditionals](#conditionals) and [lists](#lists) |

`null` and `undefined` show nothing. `true` and `false` show as those words, so `${done() && 'Done'}` is a build error: write `${done() ? 'Done' : ''}`. An object, a promise and a signal without its call are type errors where they are written. A name typed `any` that is called without arguments is read as a signal, and a development build throws when it turns out to be none.

Text is written as text. A value that holds `<b>` shows those three characters, whoever it came from. More: [templates](/docs/guide/templates#text), [fragments](/docs/guide/templates#fragments), [passing content in](/docs/recipes/pass-content-into-a-component).

## Attributes {#attributes}

<Example id="template-syntax-attributes" />

| Write | It does |
| --- | --- |
| `href=${address()}` | Writes the attribute, and again when a signal in it changes |
| `alt="Photo of ${name()}"` | Keeps the static text around the value |
| `title=${note() ?? undefined}` | `null` and `undefined` leave the attribute out |
| `aria-expanded=${open()}` | `true` and `false` are written as those words, as ARIA wants them |
| `disabled=${busy()}` | A true-or-false attribute, written as a DOM property. It takes a boolean and no text |
| `value=${name()}` | The field's live value, one way. For both ways, see [fields](#fields) |

The true-or-false attributes are `checked`, `selected`, `disabled`, `open`, `hidden`, `readonly`, `required`, `multiple`, `indeterminate` and `muted`. `hidden` also takes `'until-found'`. An attribute's name is fixed: it cannot be a `${…}`.

A prefix means nothing here. `:src`, `.value` and `?disabled` are build errors, and so are the names of other frameworks, such as `className` (`THANE006`). More: [attributes](/docs/guide/templates#attributes).

## Classes and styles {#classes-and-styles}

| Write | It does |
| --- | --- |
| `class="field"` | Static classes, which a toggle leaves alone |
| `class:invalid=${error() !== ''}` | Adds the class while the condition is truthy, and takes it away while it is not |
| `class="btn ${kind()}"` | One text for the whole attribute. Give `''` where the value adds nothing |
| `style="color: ${ink()}; width: ${size()}px"` | Each declaration is a binding of its own |
| `style=${rules()}` | The whole inline style, as text |

An element has `class:` toggles or a `class=${…}`, and not both, because the second writes over every class (`THANE017`). More: [classes and styles](/docs/guide/classes-and-styles).

## Events {#events}

<Example id="template-syntax-events" />

| Write | On the event |
| --- | --- |
| `@click=${save}` | Calls the function with the event |
| `@input=${(event) => query(event.currentTarget.value)}` | Calls the arrow function. `event` is typed by the event's name and the element |
| `@click=${count(count() + 1)}` | Runs the expression as written, on each click and never before |
| `@click=${remove(book.id)}` | The same, for a call with arguments |

A signal is not a handler: `@click=${open}` would set the signal to the event, so it is a build error (`THANE414`). Write `@click=${open(true)}`.

### Modifiers {#modifiers}

Modifiers follow the event's name and combine in any order: `@keydown.enter.prevent`.

| Modifier | What it does |
| --- | --- |
| `.prevent` | Calls `preventDefault()` before the handler |
| `.stop` | Calls `stopPropagation()` before the handler |
| `.self` | Runs the handler only when the event's target is the element itself |
| `.once` | Runs the handler once, and then removes the listener |
| `.passive` | Registers a passive listener. It cannot be combined with `.prevent` |
| `.capture` | Runs the handler in the capture phase |
| `.enter`, `.tab`, `.space`, `.delete`, `.esc` or `.escape` | Only for that key. `.delete` is Backspace too |
| `.up`, `.down`, `.left`, `.right` | Only for that arrow key |

The guards (`.self` and the keys) are checked first, then `.prevent` and `.stop` run, then the handler. Several keys mean any of them. In a list row `event.currentTarget` is the list's container, so read `event.target` there. More: [events](/docs/guide/events), [custom events](/docs/recipes/custom-events).

## Fields {#fields}

<Example id="template-syntax-fields" />

| Write | It takes |
| --- | --- |
| `<input bind:value=${name}>`, `<textarea bind:value=${note}>` | A `Signal<string>`, without its call |
| `<select bind:value=${tea}>` | A `Signal<string>` that holds the value of an option |
| `<input type="checkbox" bind:checked=${gift}>` | A `Signal<boolean>` |
| `<input type="radio" checked=${size() === 's'} @change=${size('s')}>` | One signal for the group, compared and written by each radio |

There is no other `bind:`. A `computed()` cannot be bound, because it cannot be written. A field that starts from loaded data and is then edited is bound to a `linked()` signal. For a number, use `value=${seats()}` with an `@input` that reads `valueAsNumber`.

A `<select>` shows the option that its value names, also when the options are loaded after the value. While no option has that value, it shows none. More: [forms](/docs/guide/forms), [linked state](/docs/guide/linked-state).

## Conditionals {#conditionals}

<Example id="template-syntax-when" />

| Write | It shows |
| --- | --- |
| `when(open(), A)` | `A` while the condition is truthy, and nothing while it is not |
| `when(open(), A, B)` | `A` or `B` |
| ``when(user(), (u) => html`…${u.name}…`)`` | The branch while there is a value. `u` is typed without `null` |
| `when(sent(), A, when(sending(), B, C))` | The first branch whose condition is truthy, or `C` |

`A`, `B` and `C` are templates, fragments or child component calls, and so is what the function returns. A call stands there by itself, with no template around it. What is hidden is not in the page: its elements are removed and its components destroyed. A ternary or an `&&` between templates is refused, and the message is the line to write:

<Example id="template-syntax-ternary" />

More: [conditionals](/docs/guide/conditionals).

## Loaded data {#loaded-data}

An async computed is given to `when()` itself, without its call. It is the one signal that is.

<Example id="template-syntax-async" />

| Part | Shows while |
| --- | --- |
| The second argument | A value has loaded, also while it loads again |
| `loading` | Nothing has loaded yet, and nothing has failed |
| `failed` | The latest run failed, and what had loaded before answers another question |

A `when()` without `failed` shows nothing when the load fails. The build then asks that the page reads `forecast.error()` somewhere else (`THANE420`). More: [loading data](/docs/guide/loading-data#states).

## Lists {#lists}

<Example id="template-syntax-repeat" />

`repeat(items, row, options)` takes the array, a row written in the call, and an object with two optional keys.

| Part | It takes |
| --- | --- |
| `items` | An array, most often a signal's: `books()` |
| `row` | ``(book) => html`…` `` or ``(book, index) => html`…` ``, with plain names. One root element, or one child component call |
| `key` | The name of a property, `'isbn'`, or a function of the item. Each key belongs to one item |
| `empty` | One static element, shown while the array is empty |

A row keeps its element, its focus and what was typed in it as long as its key is in the list. Without a `key` a row belongs to its position. More: [lists](/docs/guide/lists).

## Element refs {#element-refs}

<Example id="template-syntax-ref-and-slot" />

`const field = ref<HTMLInputElement>()` makes a ref, and `<input ${field}>` fills it. `field.el` is the element from `onMount` on, and `null` before that and while a `when()` branch hides it. A row of a list cannot hold a ref (`THANE016`): use `event.target`, or give the row a component. More: [element refs](/docs/guide/element-refs).

## Whitespace and escapes {#whitespace}

| Write | You get |
| --- | --- |
| `<b>x</b> <i>y</i>` on one line | A space between them |
| The same two on two lines | No space: a line break between tags is the layout of your file. The same goes for a `when()`, a list and a component |
| A line break beside text or beside `${name()}` | One space |
| `&#32;` | A space, wherever it stands |
| `\${price}` | The characters `${price}`, and no binding |
| `<!-- a note -->` | Nothing: a comment stays in your source |

Text in `<pre>` and `<textarea>` is kept as written. A formatter that moves a tag to its own line takes the space with it, so check the page after you format.

## HTML, and not JSX {#not-jsx}

| Written | Write | Code |
| --- | --- | --- |
| `<div />` | `<div></div>`. Void elements such as `<input />` may close themselves | `THANE009` |
| `<Badge count={n} />` | `${Badge({ count: n() })}` | `THANE009` |
| `className`, `htmlFor`, `onClick` | `class`, `for`, `@click` | `THANE006` |
| `{name}` or `{{ name }}` | `${name()}` | `THANE433` |
| ``items().map((item) => html`…`)`` | ``repeat(items(), (item) => html`…`)`` | `THANE404` |
| A `<div>` in a `<p>`, or text directly in a `<table>` | Markup the browser leaves where it is | `THANE009` |

Each code has a page with a failing example and its fix: [error codes](/errors).
