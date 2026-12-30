---
title: navigate
heading: navigate()
description: Goes to another page of the app from code, after a form or a saved record. The path is checked against the routes.
group: API of thane/router
order: 234
since: 0.2.0
checked: 2026-12-27
errors: [THANE437]
related:
  - /docs/reference/href
  - /docs/reference/navigate-back
  - /docs/reference/route-paths
  - /docs/recipes/typed-routes
  - /docs/guide/routing
---

<Signature of="navigate" />

The router follows every link of the app, so most navigation needs no code. Some moments have no link: a form was sent, a record was saved, somebody signed out. For those there is a function.

## Parameters {#parameters}

It is called as `navigate(path)` or as `navigate(pattern, params)`.

| Parameter | Type | What it is |
| --- | --- | --- |
| `path` | `RoutePaths` | Where to go. A query and a hash may follow the path |
| `pattern` | a route with parameters or a `search` schema | The route's key, `/parcels/:number` |
| `params` | an object | A value for each parameter, and any of the route's search values. They are encoded for you, as `href()` does it |

## Returns {#returns}

Nothing. The address has changed when it returns, and the page follows when its code and its data are there.

## Example {#example}

<Example id="api-navigate" />

What the user typed is a value and not a piece of an address, so it goes into `params`. A slash in it stays a part of the number.

## Usage {#usage}

### After something was saved {#after-a-save}

An `action()` answers `true` when it went well. The new page is opened then, and on an error the form is still there with everything in it.

<Example id="api-navigate-after-save" />

### After signing in or out {#sign-out}

<Example id="api-define-routes-guard" />

## Caveats {#caveats}

- **The address you are at is ignored.** Nothing happens, and no entry is added to the history. To load a page again, use a signal that its data depends on, or `location.reload()`.
- **It adds an entry to the history.** The back button returns to where the call was made. For an entry that is replaced, use `redirectTo` or `canEnter` in the route table.
- **A link stays the better choice for going somewhere.** It can be opened in a new tab, copied, and read out as a link. A button with `navigate()` can do none of these.
- **Its order is fixed.** The scroll position is saved first, so that the back button finds it again.
- **It takes paths of the app.** For another site, set `location.href`, or write a link.

## Common mistakes {#common-mistakes}

The call and the route table are in two files, and one of them was renamed:

<Example id="api-navigate-unknown-path" />

A path that is held in a variable needs the type `RoutePaths`. Typed as `string`, it could be anything, and the call refuses it.
