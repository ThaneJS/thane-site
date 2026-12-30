---
title: Renamed and removed APIs
description: Every API of Thane that has another name now, or is gone, with what to write in its place.
order: 60
checked: 2026-12-27
keywords: [whenElse, mountComponent, ComponentHTMLSelector, typecheck, router-outlet, deprecated, breaking changes, old API]
related:
  - /docs/project/upgrading
  - /docs/project/releases
  - /docs/reference/api
  - /docs/reference/template-syntax
  - /errors
---

Code written for Thane 0.2.0 does not build with what these docs describe, and an article or a coding agent may still know the older names. Find the old form in the left column. To move a whole app, follow [the upgrade guide](/docs/project/upgrading), which has the same changes in the order to make them.

## Globals that are imports now {#imports}

| Before | Now |
| --- | --- |
| `html`, `css`, `when` and `repeat` are there without an import | `import { css, html, repeat, when } from 'thane'` |
| `navigate`, `navigateBack` and `currentPath` are there without an import | `import { currentPath, navigate, navigateBack } from 'thane/router'` |

An import keeps its name. `import { html as h }` is refused (`THANE413`), because the compiler finds these functions by it.

## Mounting {#mounting}

| Before | Now |
| --- | --- |
| `mount({ component: App, target })` | `mount(App, { target })` |
| `mount({ component: App, router: { routes } })` | `mount(App, { routes })` |
| `mount({ router: { routes } })` | `mount(routes)` |
| `mountComponent(App, …)` | `mount(App, …)` |
| An element with `id="router-outlet"` | `<router-outlet></router-outlet>` in the template of the shell |
| `startRouter`, `stopRouter`, `matchRoute` | Removed. `mount()` with routes starts the router, and `unmount()` of what it returned stops it |

## Templates {#templates}

| Before | Now |
| --- | --- |
| `whenElse(open(), A, B)` | `when(open(), A, B)` |
| `<p ${when(open())}>Open</p>` | `` ${when(open(), html`<p>Open</p>`)} `` |
| `repeat(rows(), row, empty, (item) => item.id)` | `repeat(rows(), row, { key: 'id', empty })` |
| A function that returns an `html` template | A component, or the template in a `const` |
| `disabled=${busy() ? '' : null}` | `disabled=${busy()}`: the attribute takes a boolean |
| A template used as a string | An `html` template is a `Fragment`, and has no text to read |

`.value=${…}`, `?disabled=${…}` and `onclick=${…}` were never forms of Thane, and are errors now (`THANE006`). The same goes for `className`, `key`, `v-if` and `(click)`: the message says what to write.

## Components and pages {#components-and-pages}

| Before | Now |
| --- | --- |
| `defineComponent('custom-button', setup)` | `const CustomButton = defineComponent(setup)`: the selector comes from the name |
| `defineComponent('user-page', ({ route }) => …)` | `definePage('/users/:id', ({ route }) => …)`. A component has no `route` |
| `effect(() => { …; return cleanup; })`, and the same in `onMount` | `onCleanup(cleanup)` inside the function (`THANE428`) |
| `.product-card { … }` in a stylesheet, for the component `ProductCard` | `product-card { … }`: address a component by its element |

## Routes {#routes}

| Before | Now |
| --- | --- |
| `component: () => import('./pages/Home.js')` | `component: () => import('./pages/Home.js').then((m) => m.HomePage)` |
| `'/about': { component, title: 'About' }` | `'/about': { component, meta: { title: 'About' } }` |
| `declare module 'thane'` with a `Register` interface | Removed. The types of routes are generated in `.thane/types` |
| `.thane/router-types` and `__thane-router.generated.d.ts` | Delete them. Nothing writes or reads them any more |

## Types {#types}

| Before | Now |
| --- | --- |
| `ComponentHTMLSelector<P>` | `Component<P>` |
| `ComponentRoot`, `ComponentReturnType`, `MountOptions` | Removed. What a setup is given is `ComponentContext`, and what `mount()` returns is `MountHandle` |
| The types of the route table and its parameters | Removed. `RoutePaths` names the paths, and `route` is typed in the page |
| A computed passed where a `Signal` is asked for | A type error. Ask for a `ReadonlySignal` when you only read it |

## The command line and the config file {#cli}

| Before | Now |
| --- | --- |
| `thane typecheck` | `thane check`, which reports lint and template errors too |
| `thane dev --prod` | `thane serve --prod` |
| `--target`, and `"target"` in the config file | Removed. A build keeps the JavaScript you wrote: see [browser support](/docs/reference/browser-support) |
| `--app`, and `"app"` in the config file | Removed. Take it out |
| The metafile of `--analyze` in the output folder | `.thane/metafile.json` |

## Modules of the package {#modules}

| Before | Now |
| --- | --- |
| `thane/compiler`, `thane/compiler/cli` | Removed. Build with the `thane` command and `thane.config.json` |
| `thane/runtime` in an app | For compiled code only. It changes together with the compiler |

## Retired error codes {#codes}

`THANE008`, `THANE401`, `THANE402`, `THANE406`, `THANE407`, `THANE410` and `THANE416` are not reported any more, and their numbers are not used again. Several things they refused are allowed now: the keys of a component in any order, several components in one file, and a template imported from another file.

The page of each code that is reported is under [error codes](/errors).
