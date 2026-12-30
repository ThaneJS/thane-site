---
title: currentPath
heading: currentPath()
description: The path of the page as a signal. What reads it follows each navigation, in a template, a computed or an effect.
group: API of thane/router
order: 246
since: 0.2.0
checked: 2026-12-27
errors: [THANE414, THANE417, THANE419]
related:
  - /docs/reference/is-active
  - /docs/reference/navigate
  - /docs/recipes/active-links
  - /docs/recipes/analytics
---

<Signature of="currentPath" />

The frame around the pages stays while they change, and some of it depends on where the user is: a breadcrumb trail, a heading, a counter of visits. The browser has the answer in `location.pathname`, and tells nobody when it changes. This signal does.

## Parameters {#parameters}

None. It is a `ReadonlySignal<string>`, which is read by calling it: `currentPath()`.

## Returns {#returns}

The path as the address has it, without the query and the hash: `/trees/apple`.

## Example {#example}

<Example id="api-current-path" />

## Usage {#usage}

### Count the visits {#count}

An effect in the entry file runs for the first page and for every one after it. This is the place for a counter of your own.

<Example id="api-current-path-visits" />

### Is this the page of the link? {#is-active}

Do not compare paths by hand for that. `isActive()` knows about patterns, sections and trailing slashes:

<Example id="api-is-active" />

## Caveats {#caveats}

- **It changes at the start of a navigation.** The next page may still be loading, and the one on the screen is the old one for that moment. A redirect or a refusal can change the path again.
- **It is encoded.** On the route `/über` it is `/%C3%BCber`. In a page, `route.params` has the decoded values.
- **A trailing slash stays in it,** when the user came with one.
- **The query is not in it.** A page reads that from `route.search`. When only the query changes, `currentPath()` stays the same and what reads it does not run.
- **It is read only.** To go somewhere, call `navigate()`. A call with an argument is `THANE419`.

## Common mistakes {#common-mistakes}

The shell is made once, and so is everything its setup reads. A path that was read there is the first one, whatever happens later:

<Example id="api-current-path-read-once" />

Without the call, `${currentPath}` is the signal and not its value. That is `THANE414`.
