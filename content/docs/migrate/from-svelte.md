---
title: Moving from Svelte to Thane
description: Where Svelte 5's runes, blocks and bindings go in Thane, one reading list in both, and what you give up on the way.
order: 30
checked: 2026-12-27
errors: [THANE434, THANE417, THANE418, THANE435]
related: [/compare/svelte, /docs/guide/signals, /docs/guide/lists, /docs/guide/styling, /docs/migrate/into-an-existing-page]
keywords: [svelte, runes, $state, $derived, $effect, snippets, sveltekit]
---

Svelte 5 and Thane agree on the large things. Both compile components, both update the places that read a value, and neither compares a virtual DOM. They disagree on how much of it you should see. Svelte lets `count += 1` be an update, and Thane has you write `count(count() + 1)`.

So the ideas carry over and the keystrokes do not. The left column below is Svelte 5 with runes. Code that still has `$:` and `export let` is worth [migrating to runes](https://svelte.dev/docs/svelte/v5-migration-guide) first, since that step has a tool and this one has none.

## Runes, blocks and their counterparts {#counterparts}

| In Svelte | In Thane |
| --- | --- |
| A `.svelte` file | A `.ts` file with one or more `defineComponent()` |
| `let count = $state(0)` | `const count = signal(0)` |
| `count += 1` | `count(count() + 1)` |
| `$state.raw(…)` | `signal(…)`: a signal never looks inside its value |
| `$derived(…)`, `$derived.by(…)` | `computed()` |
| A `$derived` that you also assign to | `linked()` |
| `$effect(…)` with a returned cleanup | `effect()` with `onCleanup()` |
| `let { name, size = 2 } = $props()` | `({ props }) => …` and [`props.size ?? 2`](/docs/recipes/default-prop-values) |
| `$bindable()` | A prop that is a signal |
| `{count}` | `${count()}` |
| `{#if}`, `{:else}` | `when(condition, one, other)` |
| `{#each items as item (item.id)}`, `{:else}` | `repeat(items(), (item) => …, { key: 'id', empty })` |
| `{#await promise}`, `{:then}`, `{:catch}` | `when(loaded, …, { loading, failed })` over an async `computed()` |
| `{#snippet}`, `{@render children()}` | A prop of the type `Fragment`, or a small component |
| `{@html …}` | [A sanitised value, on purpose](/docs/recipes/render-trusted-html) |
| `onclick={save}` | `@click=${save}` |
| `bind:value={name}` | `bind:value=${name}`, for a signal that holds text |
| `bind:this={input}` | `ref()` |
| `class={{ late: isLate }}`, `class:late` | `class:late=${isLate()}` |
| An action, an attachment | A function that is given the `ref()`, called in `onMount` |
| Context | A prop, or signals in a module |
| `<style>` | `styles` with the `css` tag. A rule also reaches child components |
| `<svelte:window onkeydown={…}>` | A listener added in `onMount` and removed with `onCleanup()` |
| `src/routes` of SvelteKit | `defineRoutes()` in `thane/router` |

## A reading list, twice {#a-reading-list}

<Example id="from-svelte" />

Svelte's version is shorter, and that is no accident of this example. `books.push(…)` and `bind:checked={book.read}` change the data where it lies, because `$state` wraps it in a proxy that notices. Thane's version makes a new array each time and says which book differs.

What you get for the extra lines is that a value is only a value. A book from a signal can be compared, cloned, stored or sent as it is, with no `$state.snapshot()` on the way out.

## What works differently {#what-works-differently}

### Changing in place is an error {#changing-in-place}

This is the habit that costs the most in a move from Svelte. The push below is right in a `.svelte` file, and here it would leave the page as it was:

<Example id="thane434" />

Sorting is the quiet version of the same thing. `sort()` changes the array it is called on, so sort a copy:

<Example id="thane434-sort" />

### A read outside the template is a copy {#reads-in-the-setup}

Svelte warns about `const total = price * count` with [`state_referenced_locally`](https://svelte.dev/docs/svelte/compiler-warnings#state_referenced_locally), and builds. For Thane it is an error, with the same reason behind it:

<Example id="thane417" />

### Props that you took apart {#props}

`let { guest } = $props()` stays reactive in Svelte. In Thane, `props` is an object, and a name taken out of it is a copy. Write `props.guest` where you need it:

<Example id="thane417-props" />

### Where writes may stand {#where-writes-may-stand}

Both frameworks refuse a write inside a derived value. Svelte throws `state_unsafe_mutation` when it happens, and Thane stops the build:

<Example id="thane418" />

An effect that writes what it reads is found the same way (`THANE435`). In Svelte the runtime ends such a loop with `effect_update_depth_exceeded`.

### Loading {#loading}

`{#await}` takes a promise that you made. An async `computed()` makes its own. It runs again when a signal that it read changes, aborts the older request, and keeps the last value until the next arrives. The states move into the options of `when()`:

<Example id="template-syntax-async" />

A load whose failure is never shown is an error here (`THANE420`). In Svelte, `{:catch}` may be left out.

### A shared module is a `.ts` file {#shared-modules}

Runes need a file called `.svelte.ts`, and a `$state` that is reassigned cannot be exported from it. A Thane signal is an ordinary value: export it from any module, import it, and call it. `count` and `count(5)` mean the same in every file.

## What Svelte has and Thane does not {#no-equivalent}

- **SvelteKit.** Server rendering, form actions, server load functions and adapters have no counterpart. Thane has a client router and [pages written at build time](/docs/guide/prerendering).
- **`transition:`, `in:`, `out:` and `animate:`.** Svelte keeps an element on the page until its outro has played, and moves rows with a FLIP animation. In Thane you write [CSS for entering and leaving](/docs/recipes/enter-and-leave).
- **Springs and tweens.** `svelte/motion` has no counterpart. The Web Animations API or a small library does that work.
- **`<svelte:boundary>`.** No error boundary, and no pending state for a subtree.
- **Deep reactivity.** `$state` proxies, `SvelteMap` and `SvelteSet`. Thane has signals, and signals inside items.
- **Shorter code.** A Svelte component usually takes fewer lines, for the reasons shown above.
- **An editor that knows the markup.** Svelte's extension checks a component as you type. In Thane, mistakes in a template are reported by `thane check` and `thane dev`.

## Moving a real app {#checklist}

1. Look at `src/routes` first. Every `+page.server.ts` needs an API behind it, because Thane has no server. If there are many, the move is a rewrite of the backend too.
2. Search for `transition:` and `animate:`, and decide for each whether CSS is enough.
3. Turn `.svelte.ts` modules into store modules. `$state` becomes `signal()`, `$derived` becomes `computed()`, and the getters around them go away.
4. In those modules, replace each change in place by a new array or object. The check finds what you miss when the change is made to a signal's value.
5. Put one component [into the page you have](/docs/migrate/into-an-existing-page), and let the two live side by side.
6. Move components from the leaves up. The markup is mostly a matter of `{…}` to `${…()}` and `on…` to `@…`.
7. Paste each `<style>` into `css`. Then check its rules for bare tag names, which reach into child components here.
8. Run `bunx thane check` after every file, and the end-to-end tests after every page.
