---
title: Moving from Angular to Thane
description: Signals, inputs, outputs and services have a place in Thane, and classes and injectors do not. One ticket list in both, and a plan for the move.
order: 50
checked: 2026-12-27
errors: [THANE006, THANE417, THANE415, THANE409]
related: [/compare/angular, /docs/guide/components, /docs/guide/shared-state, /docs/guide/routing, /docs/migrate/into-an-existing-page]
keywords: [angular, signals, dependency injection, services, rxjs, resource, zoneless, cli]
---

An Angular app brings its own answer to every question: forms, HTTP, routing, translation, tests, and how files are named. Thane answers fewer of them. So the first job in this move is a list of what Angular does for you today, and the code comes second.

The code itself is less of a jump than it was before signals. This page assumes Angular 22 as its own documentation teaches it: standalone components, signal inputs, `@if` and `@for`, and no Zone.js. An app that still depends on Zone.js should [go zoneless](https://angular.dev/guide/zoneless) first, inside Angular, where there are tools for it.

## What becomes of what {#what-becomes-of-what}

| In Angular | In Thane |
| --- | --- |
| `@Component` on a class | `defineComponent()` with a function |
| Fields and methods of the class | Constants and functions in the setup |
| `selector: 'app-ticket'` | Derived from the name: `TicketRow` becomes `<ticket-row>` |
| `templateUrl`, `template` | The `html` template that the function returns |
| `signal()`, `.set()`, `.update()` | `signal()`, `count(1)`, `count(count() + 1)` |
| `computed()`, `linkedSignal()`, `effect()` | `computed()`, `linked()`, `effect()` |
| `resource()`, `httpResource()` | `computed(async (signal) => …)` |
| `input()`, `input.required()` | An optional or a required field in the type of the props |
| `output()` and `.emit()` | [A prop that is a function](/docs/recipes/events-from-child-to-parent) |
| `model()` | A prop that is a signal |
| `<ng-content>` | A prop of the type `Fragment` |
| `@if`, `@else`, `@switch` | `when(condition, one, other)` |
| `@for` with `track`, `@empty` | `repeat(items(), (item) => …, { key: 'id', empty })` |
| `{{ price() }}` | `${price()}` |
| `[disabled]="saving()"` | `disabled=${saving()}` |
| `(click)="save()"` | `@click=${save()}` |
| `[(ngModel)]="name"` | `bind:value=${name}` |
| A pipe, as in `total() \| currency` | A function: `${money(total())}` |
| `@Service()`, `inject()` | A module that exports signals and functions |
| `DestroyRef`, `ngOnDestroy` | `onCleanup()`, or `onDestroy` in the returned object |
| `viewChild()` | `ref()` |
| `styles`, emulated encapsulation | `styles` with the `css` tag. A rule also reaches child components |
| Signal forms, reactive forms | Signals and a `computed()` for each check: [form validation](/docs/recipes/form-validation) |
| `provideRouter()`, guards, resolvers | `defineRoutes()`, [guards](/docs/recipes/guards-and-redirects), and an async `computed()` in the page |
| `HttpClient` with interceptors | `fetch` behind [a function of your own](/docs/recipes/authentication) |
| `bootstrapApplication()` | `mount()` |

## A ticket list, twice {#a-ticket-list}

<Example id="from-angular" />

The three files are the same three on both sides. The service becomes a module: `tickets` is not exported, so it is as private as a `private` field, and `openTickets` can be read by anyone and written by nobody. The output becomes `onClose`, a function that the row calls.

Nothing registers the module. The first `import` of it creates the state, and every other import gets the same one.

## What works differently {#what-works-differently}

### There is no class, so there is no `this` {#no-class}

State is a constant in a function, and methods are functions beside it. Nothing is protected, public or decorated. The life of the component is two optional functions in the returned object, and their names are checked, as a wrong one would never be called:

<Example id="thane415" />

A component is known by its export. It has to be a named one, and two components of an app cannot share a name.

### Bindings use Thane's own marks {#bindings}

The brackets and parentheses of Angular mean nothing to the build. `(click)`, `[disabled]` and `*ngIf` are refused, and so are the forms of other frameworks:

<Example id="thane006-on-click" />

Strings need care in the other direction. In `[title]="heading()"` the quotes hold an expression. In Thane, a value is always `${…}`, and `title="heading()"` is that text.

### Inputs are plain values behind `props` {#inputs}

`ticket()` reads an `input()`. In Thane the read is `props.ticket`, without a call, and the template follows it. What you cannot do is take it out of `props` first:

<Example id="thane417-props" />

### A write is applied at once {#writes}

Angular marks a component and updates the page a moment later. In Thane the DOM has changed when the write returns, and there is no change detection to schedule, mark or skip. `ChangeDetectionStrategy` and `ChangeDetectorRef` have nothing to become.

Both frameworks refuse a write inside a `computed()`. Angular throws [`NG0600`](https://angular.dev/errors/NG0600) when it happens, and Thane says so in the build (`THANE418`).

### Loading and saving {#loading-and-saving}

An async `computed()` is close to a `resource()`. It is given an `AbortSignal`, it keeps the newest run, and it has `loading()`, `error()` and `reload()`. There are two differences. There is no `params` function, because every signal that the function reads is followed, before and after an `await`. And `value()` of a failed resource throws, where the call here gives the last value or `undefined`.

<Example id="template-syntax-async" />

A save is an `action()`. It knows whether it is running and what went wrong, and the build asks you to show the error.

### RxJS {#rxjs}

Thane neither uses observables nor forbids them. For a request, an async `computed()` replaces the usual `switchMap`. For a true stream, subscribe in an `effect()` or in `onMount`, write each value to a signal, and unsubscribe with `onCleanup()`. [Live data](/docs/recipes/live-data) has the shape of it. A long chain of operators can stay as it is, with one signal at its end.

## What Angular has and Thane does not {#no-equivalent}

- **Dependency injection.** No tokens, no providers for one route or one branch, and no swapping a service in a test. A module is one instance for the whole page, and [a test resets it](/docs/recipes/test-state).
- **Server rendering, hydration and `@defer`.** A build can [write pages as HTML](/docs/guide/prerendering). A part that loads later is [an `import()`](/docs/recipes/load-code-on-demand).
- **Forms.** Signal forms and reactive forms know touched, dirty, pending and nested groups. In Thane you write the signals you need.
- **Pipes and `@angular/localize`.** `Intl` in a function of your own, and [no extraction of messages](/docs/recipes/internationalisation).
- **Material, the CDK and Aria.** Overlays, virtual scrolling, drag and drop, focus handling. In a business app this is often the largest part of the work.
- **`ng generate`, `ng update` and schematics.** Thane has `thane init`, and [upgrades are done by hand](/docs/project/upgrading) with the list of changes.
- **A support policy.** Each major of Angular has [24 months of support](https://angular.dev/reference/releases) from a team. Thane is before 1.0 and has one author.
- **Structure that is decided for you.** In a large team this can be worth more than any item above.

## Moving a real app {#checklist}

1. Write down every `@angular/*` package you import and what takes its place. Material, forms and localisation decide whether this move makes sense.
2. Stay in Angular and finish its own modernisation: standalone components, signals, `@if`, zoneless. Each of these steps makes the next ones shorter.
3. Turn services into modules, starting with those that inject nothing. An `inject()` becomes an `import`.
4. Replace interceptors by one function that calls `fetch`, adds the headers and throws for a bad status.
5. Choose one page with few forms, and [mount it inside the running app](/docs/migrate/into-an-existing-page). Angular draws a custom element when the component lists `CUSTOM_ELEMENTS_SCHEMA`.
6. Rewrite pipes as functions in one file. They are easier to test there.
7. Move components from the leaves up, with `bunx thane check` after each.
8. Move the routes last and in one step, with their guards.
9. Keep the end-to-end tests throughout, and write [new component tests](/docs/recipes/test-a-component) as parts arrive.
