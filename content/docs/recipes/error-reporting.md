---
title: Report errors from the browser
heading: Report errors in a Thane app
description: Uncaught errors reach the window. Failed loads, saves and pages do not, since the app shows them. Send all three kinds to your server.
group: App concerns
order: 2070
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`componentDidCatch` of an error boundary, `onUncaughtError` of `createRoot`, and Sentry's React SDK."
  vue: "`app.config.errorHandler`, and `onErrorCaptured`."
  svelte: "`handleError` in `hooks.client.ts`, and `<svelte:boundary onerror>`."
  solid: "`<ErrorBoundary>` with its callback, and `catchError`."
  angular: "A class that implements `ErrorHandler`."
related: [/docs/recipes/not-found-and-error-pages, /docs/recipes/debugging, /docs/guide/saving-data, /docs/guide/loading-data]
---

A user whose order fails closes the tab, and you never hear of it. Three kinds of failure are worth sending home, and each one is caught in a different place.

<Example id="error-reporting" />

Click each button. The list is what your server would have received.

## How it works {#how-it-works}

| What fails | Where it goes | Who reports it |
| --- | --- | --- |
| A click handler, a computed or an effect throws | To `window`, as an `error` event | `reportUncaught()`, once for the app |
| A load or a save fails, and the page shows it | Into `orders.error()` or `cancel.error()` | An `effect()` beside it |
| A page cannot be opened | To the `error` route, as `route.error` | That page |

**The first kind** is what nobody expected. Call `reportUncaught()` as the first line of `main.ts`, so that it also hears what goes wrong while the app starts. A promise that nobody handles arrives as `unhandledrejection`.

**The second kind** was expected and handled: the user reads a message. An async computed and an action keep their error for the page and throw it nowhere, so the window never hears of it. The effect passes it on. It runs again only when the error changes.

**The third kind** is a script that did not arrive, or a page whose setup threw. The router shows the `error` route and writes to the console, and a production build has no console calls left. Report it from the page itself:

<Example id="error-reporting-page" codeOnly />

## Variations {#variations}

### A service in place of your own address {#a-service}

The browser package of an error service listens to the same two events once it is started, so `reportUncaught()` is not needed. Call its function for a caught error, often `captureException()`, where `report()` stands here.

### Readable stack traces {#source-maps}

In production a stack names `main-pch9j8mi.js:1:20713`. Build with `--sourcemap` and keep the `.map` files, and most services translate it back. The files contain your source, so upload them to the service and delete them from `dist` before you publish, unless your code is public anyway.

### Which version was it {#which-version}

Send a version along. A constant from [`"define"`](/docs/recipes/environment-variables) with the commit's short hash is enough. Without it you cannot tell a new fault from an old tab.

## Pitfalls {#pitfalls}

- **An effect that throws can report hundreds of times.** `report()` sends each message once. Keep some limit like that.
- **Other people's errors arrive too.** Browser extensions throw in your page. Leave out what has no file of your site in its stack.
- **Do not send what the user typed.** A message such as "Ada@example.com is no address" is personal data in your logs. Put values in your errors with care.
- **A report must not fail loudly.** If `report()` throws, the window hears of an error and calls it again. `sendBeacon()` returns `false` and does not throw.
- **An aborted request is no error.** An async computed leaves out what it cancelled itself. In code of your own, skip errors whose `name` is `AbortError`.

## Accessibility {#accessibility}

A report is for you, and the user needs a sentence too. Say what did not work and what to do next, in a `role="alert"`, and leave out codes that only you can read.
