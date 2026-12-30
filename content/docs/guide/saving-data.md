---
title: Saving data
description: Send a change to a server with an action. Show that it is saving, say when it failed, load what changed, and show the result before the answer.
group: Data
order: 170
status: built-in
since: 0.3.0
checked: 2026-12-27
errors: [THANE421, THANE422, THANE425, THANE430]
keywords: [mutation, POST, submit, useMutation, optimistic update, pending, save button]
comingFrom:
  react: "`useActionState()` or `useTransition()`, or `useMutation` of a library. `optimistic()` is `useOptimistic()`."
  vue: "An `async` function with a `ref` for pending and one for the error, or a mutation of a library."
  svelte: "A form action of SvelteKit with `use:enhance`, or an `async` handler with state of your own."
  solid: "An `async` handler with signals of your own, or `action()` of Solid Router."
  angular: "A method that subscribes to `HttpClient`, with signals of your own for pending and the error."
do:
  - "Put every change that a server has to accept into an `action()`."
  - "Show `save.error()` next to the button that caused it."
  - "Reload what you loaded after a save, with `tasks.reload()`."
  - "Read a signal where you write it, after the `await`."
dont:
  - "Wrap the call of an action in `try` and `catch`: it never rejects."
  - "Load a page's data with an action."
  - "Copy the server's answer into a signal that something else also writes."
  - "Forget to tell the visitor when it failed. The build refuses that."
related: [/docs/guide/loading-data, /docs/recipes/optimistic-updates, /docs/guide/forms, /docs/reference/action, /docs/recipes/form-validation]
---

A save can take a while, and it can fail. Until it is done the button should not be pressed again, and afterwards someone has to be told how it went. An `action()` is an `async` function that keeps track of both.

<Example id="saving-data" />

The first save fails here, as if there were no connection. The message appears, the text is still in the field, and pressing **Save** again works. Type more than sixty characters to see the server refuse for another reason.

## What an action tells you {#states}

You call an action like the function that you gave it, with the same arguments. Around that it has two things to read:

| Read | It gives |
| --- | --- |
| `save.pending()` | `true` from the call until every call has ended |
| `save.error()` | What the last failure threw, as an `Error`, until the next call starts |

A thrown error ends up in `save.error()`, and nowhere else. The call itself never rejects. It gives `true` or `false`, for code that goes on only when it worked:

```ts unchecked="a line out of a handler"
if (await save()) navigate('/notes');
```

The server's own words are often the best message. For that the function has to throw them, and `fetch` throws only when there was no answer at all. Check `response.ok`, and throw an `Error` with what came back.

## Show what has changed {#after-a-save}

After a save the page has old data. The straight way is to ask for it again:

<Example id="saving-data-list" />

`tasks.reload()` is the last line of the action. The list that is there stays until the new one arrives, so nothing jumps. Add the same task twice and the server refuses. The field then keeps its text, since `draft('')` comes after the line that threw.

An action may write signals after an `await`, which an async computed may not. Clearing a field or closing a dialog is part of a save.

## Show it before it is saved {#optimistic}

A tick in a checkbox should not wait a second for a server. With `optimistic()` you show the value that you expect, over what was loaded, while the save is on its way:

<Example id="saving-data-optimistic" />

Tick **Salt**. The mark appears at once and is taken away again, because the server says no. No line of the example does that: an action that throws takes its optimistic value back. One that works holds the value until the reload is in.

The function gets the current list and returns the expected one. The `key` says which entry it is about, so that after two quick clicks on one episode the later one shows. [Optimistic updates](/docs/recipes/optimistic-updates) goes further.

## One action for each row {#rows}

`pending()` belongs to the action. With one action for a whole table, every button would be disabled while one row saves. Make the row a component, and each has its own:

<Example id="saving-data-rows" />

Send both. Each button waits for its own invoice, and the message of the second stands in its own line.

## Common mistakes {#common-mistakes}

A save that fails without a word is worse than one that fails, as the visitor leaves in the belief that it worked. An action whose error is never read does not build:

<Example id="saving-data-no-failure" />

Time passes at an `await`, and what was read before it may be out of date. Two quick votes would be counted as one:

<Example id="saving-data-stale" />

## Limits {#limits}

- **An action is not stopped when its component goes.** The request has been sent, and it runs to its end. What it writes afterwards reaches signals that nobody shows.
- **Calls are not put in a queue.** A second call starts while the first runs. Disable the button with `pending()`, or give the optimistic value a `key`.
- **It gives `true` or `false`, and not the server's answer.** When you need something from the answer, such as a new id, write it to a signal in the function.
- **There are no retries.** Calling the action again is the retry.
