---
title: Debug an app
heading: Debug a Thane app
description: Print a value when it changes, stop in a handler, and read the elements of a component. And the check that finds most of it without a browser.
group: Tooling
order: 1750
status: built-in
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "React Developer Tools, and `useDebugValue`. A signal is printed with an `effect()` instead."
  vue: "Vue DevTools, and a `watchEffect` that logs."
  svelte: "The `$inspect` rune."
  solid: "Solid Devtools, and `createEffect` with a `console.log`."
  angular: "Angular DevTools, and an `effect()` that logs."
related: [/docs/project/troubleshooting, /docs/guide/effects, /docs/concepts/how-the-compiler-works, /docs/recipes/error-reporting]
---

Something on the page is wrong, and you want to know what the state is. An effect with a `console.log` in it answers that, and goes on answering while you click:

<Example id="debugging" />

Open the console of the example. "Add a person" prints one line and "Add a dish" two, because the tip depends on the bill alone.

## How it works {#how-it-works}

`effect()` runs once, and again when a signal it read has changed. A computed that comes to the same value as before does not start it. So the log shows what changed, and a line that is missing is as telling as one that is there.

`log` takes a function. `log('tip', tip)` passes the computed itself, uncalled, and it is called inside the effect. `log('tip', tip())` would read it once in the setup, and the check refuses it.

### Before you open the browser {#before-the-browser}

```pm
exec thane check
```

The classic of every signal framework is a value that was read once. It looks right on the first page and never changes. The check finds it with the line it is on:

<Example id="thane417" />

### In the developer tools {#in-the-developer-tools}

`thane dev` keeps what a production build takes out:

- **Elements.** A component is an element with its name, `<tip-calculator>`, and its classes are the ones you wrote. There is no browser extension to install, and nothing in the page that one would show.
- **Sources.** Source maps are on. A store or a helper is shown as you wrote it. A component's file is shown as the compiler left it: the setup is yours, and each binding of the template is a line of code. Line numbers can therefore differ from your file by a few. [How the compiler works](/docs/concepts/how-the-compiler-works) explains how to read it.
- **`debugger`.** A `debugger` statement in a handler, an effect or a computed stops there. It is the surest way to one line, whatever the numbers say.
- **The terminal.** Uncaught errors, rejected promises and `console.error` of the page are printed where `thane dev` runs. That is useful with a phone in your hand.

## Variations {#variations}

### Ask what a request is doing {#a-request}

An [async computed](/docs/guide/loading-data) has more to print than its value: `effect(() => console.log(teas.loading(), teas.error()))` shows each start, each end and each failure.

### Debug the production build {#production}

A fault that shows up only after `thane build --prod` is worth looking at in that build. Keep the logs and the maps for once:

```sh
bunx thane serve --prod --sourcemap --no-drop-console --no-drop-debugger
```

## Pitfalls {#pitfalls}

- **`console` calls are gone in production.** The build removes them, with what they print. A message that somebody is to receive has to be [sent](/docs/recipes/error-reporting).
- **A log that writes a signal changes what you look at.** An effect that writes to what it reads runs again. Print, and leave the state alone.
- **Reading a signal in the setup prints it once.** `console.log(bill())` there is the first value and no more.
