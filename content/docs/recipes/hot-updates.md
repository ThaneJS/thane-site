---
title: Keep state while you edit
heading: Hot updates in Thane
description: A saved file changes the open page without a reload, and signals keep their values. What is kept, what starts again, and what reloads the page.
group: Tooling
order: 1740
status: built-in
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "Fast Refresh, which keeps the state of `useState` by the order of the hooks. Here it is kept by name."
  vue: "Hot module replacement of `vue-loader` or Vite, which keeps state when the template or the styles change."
  svelte: "Hot module replacement in Vite, which keeps `$state` where it can."
  solid: "`solid-refresh`, which mounts a changed component again."
  angular: "`ng serve` with HMR, which replaces styles and templates."
related: [/docs/reference/cli, /docs/recipes/debugging, /docs/guide/shared-state, /docs/start/project-layout]
---

You have filled in half a form to reach the state you are working on. Then you change a word in the template. `thane dev` puts the new code into the open page, and the form stays as you had it.

```pm
run dev
```

<Example id="hot-updates" codeOnly />

Click to three tins, write a name, and change `tins` to `boxes` in the file. The button says "3 boxes", and the name is where you left it. The time is new, since the setup has run again.

## How it works {#how-it-works}

When a component's file is saved, each instance of its components on the page is mounted again in its place, with the new code, the new styles and its props. Before that, its state is set aside **by name**. A `const` signal at the top level of the setup, or of the file, starts from the value of the old signal with its name.

The rest of the page is not touched. Other components, stores and the route stay as they are.

| You save | What happens |
| --- | --- |
| A component's file | Its instances are swapped, with their state |
| A store, a helper or a stylesheet | It runs again together with the modules that import it, up to the components. The store's `const` signals keep their values |
| `main.ts`, `routes.ts` when `main.ts` imports it, `index.html`, a picture, a JSON file | The page reloads |
| A file with an error in it | Nothing in the page. The terminal has the error, and the page takes its update once the file is right |

What starts again in a swapped component:

- a `computed()`, which works itself out from the kept signals;
- an `effect()` and `onMount`, which run again, after `onCleanup()` of the old instance has run;
- a signal whose first value is now of another type, such as `signal(0)` changed to `signal('')`;
- a signal declared with `let`, or inside a function.

## Variations {#variations}

### Start a signal again {#start-again}

A signal that has got into a state you do not want keeps it through every save. Give it another name, or reload the page.

### See it on a phone {#on-a-phone}

`thane dev --host 0.0.0.0` opens the server to the network, and says at which address. The page on the phone gets the same updates. Everyone on that network can open it, so do this on one you trust.

## Pitfalls {#pitfalls}

- **A signal in the wrong place loses its value.** If one starts again on each save, look whether it is a `const` directly in the setup.
- **A listener added by a module is added again.** `window.addEventListener(…)` at the top level of a store runs on each update of that store. Use a component with `onCleanup()`, or reload now and then.
- **A new child component starts fresh.** Children take their state from the old ones by name and order. One that you move before another of its kind can therefore start again.
- **Another Thane or TypeScript needs a restart.** They are the program that runs. Other packages are picked up by themselves.
