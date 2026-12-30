---
title: navigateBack
heading: navigateBack()
description: Goes back one step in the browser's history, like the button of the browser. The list the user came from is where it was left.
group: API of thane/router
order: 238
since: 0.2.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/navigate
  - /docs/recipes/scroll-restoration
  - /docs/guide/routing
---

<Signature of="navigateBack" />

A user three screens down a list opens one entry, reads it, and wants to go on where they were. A link to the list would start it at the top. Going back in the history returns to the place.

## Parameters {#parameters}

None.

## Returns {#returns}

Nothing. The page changes a moment later, as it does for the browser's own button.

## Example {#example}

Scroll down, open a bird, and go back:

<Example id="api-navigate-back" />

It is passed as it is, `@click=${navigateBack}`, because it takes nothing. In an arrow function it works too.

## Usage {#usage}

### Leave without saving {#cancel}

A "Cancel" that belongs to a form is a button that goes back. Give it `type="button"`, so that it does not send the form as well.

### When there may be nothing to go back to {#a-link-instead}

Somebody who opened the page from an email has no list behind them. Going back then leaves the app, or does nothing in a new tab. Where that matters, a link to the list is the safer choice: it always arrives, at the price of the scroll position.

## Caveats {#caveats}

- **It is `history.back()`,** and goes wherever the entry before leads, another site included.
- **The page is made again.** Its `load` runs and its signals start over. What stays is the address with its query, and the scroll position.
- **`scrollRestoration` decides about the position.** With `restoreOnBackForward: false` in the options of `mount()`, the list starts at the top.

## Common mistakes {#common-mistakes}

Filters that live in signals of the page are gone after the way back, since the page was made again. Keep them in the address, which the history remembers. The route's `search` schema reads them:

<Example id="api-search-string-field" />
