---
title: Moving from Vue to Thane
description: Refs, computed values and scoped styles have close relatives in Thane. This page maps the rest, shows one form in both, and lists what is missing.
order: 20
checked: 2026-12-27
errors: [THANE434, THANE433, THANE006, THANE414]
related: [/compare/vue, /docs/guide/templates, /docs/guide/forms, /docs/guide/shared-state, /docs/migrate/into-an-existing-page]
keywords: [vue, ref, reactive, v-model, v-if, pinia, nuxt, single-file component]
---

Of all the frameworks people arrive from, Vue is one of the nearest. The setup runs once, state is held in small reactive objects, `computed()` has the same name and meaning, and `@click.prevent` is written the same way. The file is different, and so is what happens when you change an array.

The left column is Vue 3.5 with `<script setup>`. From the Options API, `data()` becomes signals, `computed` becomes `computed()`, and `methods` become plain functions.

## The words, side by side {#the-words}

| In Vue | In Thane |
| --- | --- |
| A `.vue` file | A `.ts` file with `defineComponent()`: script, template and styles in one function |
| `ref(0)`, `count.value` | `signal(0)`: `count()` reads and `count(1)` writes |
| `reactive({ … })` | One signal for each field, or one signal that gets a new object |
| `computed()` | `computed()` |
| A computed with a setter | `linked()`, when it follows a value and can also be set |
| `watch()`, `watchEffect()` | `effect()`, which runs once at the start as `watchEffect()` does, with `onCleanup()` |
| `{{ price }}` | `${price()}` |
| `:href="url"` | `href=${url()}` |
| `:class="{ late: isLate }"` | `class:late=${isLate()}` |
| `v-if`, `v-else` | `when(condition, one, other)` |
| `v-for` with `:key` | `repeat(items(), (item) => …, { key: 'id' })` |
| `v-show` | `hidden=${!open()}` |
| `v-model` on a field | `bind:value=${name}`, `bind:checked=${agreed}` |
| `v-model` on a component | A prop that is a signal: the child reads it and writes it |
| `v-html` | [A sanitised value, on purpose](/docs/recipes/render-trusted-html) |
| `@submit.prevent`, `@keydown.enter` | The same, `@submit.prevent` and `@keydown.enter` |
| `defineProps<{ … }>()` | `defineComponent<{ … }>(({ props }) => …)` |
| `defineEmits()` | [A prop that is a function](/docs/recipes/events-from-child-to-parent) |
| `<slot />`, named slots | A prop of the type `Fragment`, one for each slot |
| `useTemplateRef()` | `ref()` |
| `onMounted()`, `onUnmounted()` | `onMount` and `onDestroy` in the returned object |
| `<style scoped>` | `styles` with the `css` tag. A rule stays out of parents and neighbours, and does reach child components |
| A composable | A function that makes signals, called in the setup |
| `provide()`, `inject()`, Pinia | Signals in a module: [shared state](/docs/guide/shared-state) |
| Vue Router | `defineRoutes()` in `thane/router` |
| `createApp(App).mount('#app')` | `mount(App, { target })` |

## A booking form, twice {#a-booking-form}

<Example id="from-vue" />

The two setups match line by line. In the template, directives on elements have become calls around them.

The number of nights shows the one real difference. `v-model.number` gives Vue a number. `bind:value` takes a signal that holds text, so `nights` is `'2'` and the sum converts it. [Forms](/docs/guide/forms) has the pattern for an empty or impossible number.

## What works differently {#what-works-differently}

### Arrays and objects are not watched from inside {#no-deep-reactivity}

A Vue ref is deep. `books.value.push(book)` updates the list, and so does `book.read = true`. A Thane signal knows that it was written, and nothing about what it holds. Changing the array in place would leave the page as it was, so the build refuses it:

<Example id="thane434" />

The same goes for a field of an item. Make a new item in a new array, as you would for a `shallowRef()`:

<Example id="thane434-item" />

Where one field changes often and the rest never does, give the item a signal for that field. [Lists](/docs/guide/lists) shows both.

### Every read has its brackets {#reads-have-brackets}

Vue unwraps a ref in the template, so `count.value` in the script is `count` in the markup. Thane has one form everywhere, `count()`. Two slips come from this. One is the signal without its call, and the other is Vue's own braces:

<Example id="thane433" />

### Directives stand around the element {#directives}

`v-if` and `v-for` are attributes of the element they control. In Thane the condition and the loop are functions, and the element is their argument:

<Example id="thane006-v-if" />

A row of a `repeat()` is one element, as there is no `<template v-for>` for a pair of them.

### Props are not taken apart {#props}

Since 3.5, Vue's compiler keeps a prop reactive when you destructure `defineProps()`. Thane does not. It passes one `props` object, and the read has to happen where the value is used:

<Example id="thane417-props" />

### Loading belongs to a computed {#loading}

The usual composable has a ref for the data, one for the error and one for the wait. In Thane those three are one async `computed()`, and `when()` has a template for each state:

<Example id="template-syntax-async" />

It also follows what it reads after an `await`. Vue's `watchEffect()` [tracks only what is read before the first one](https://vuejs.org/guide/essentials/watchers.html#watcheffect).

### The page is up to date at once {#no-next-tick}

Vue collects changes and updates the DOM in the next tick, hence `nextTick()`. Thane updates the DOM as part of the write, so the next line can measure the element. Several writes that belong together go in a `batch()`.

## What Vue has and Thane does not {#no-equivalent}

- **Nuxt and server rendering.** Thane can [write pages at build time](/docs/guide/prerendering), and renders nothing for a request.
- **`<Transition>`, `<TransitionGroup>` and `<KeepAlive>`.** [Entering and leaving](/docs/recipes/enter-and-leave) is done with CSS, and a component that has left the page is gone, with its state.
- **`<Teleport>`.** A `<dialog>`, a popover or [a second mount](/docs/recipes/render-outside-the-parent) covers most uses of it.
- **`provide` and `inject`.** A value for one branch of the tree travels as a prop.
- **Use without a build.** A Vue app can start from a `<script>` tag. A Thane template has to be compiled.
- **The devtools extension, and Vuetify, PrimeVue or any other set of Vue components.** Count how many of them your app uses before you plan anything.
- **Templates that the editor checks as you type.** Vue's language tools do that. Thane reports a mistake in markup from `thane check` or `thane dev`, and the editor sees only the TypeScript in it.

## Moving a real app {#checklist}

1. List what comes from Nuxt, from a component library and from Vue plugins. If the app rests on them, stop here.
2. Move Pinia stores first. State becomes signals, getters become `computed()`, and actions become exported functions. An action that saves becomes an `action()`.
3. In each store, look for `push`, `splice`, `sort` and assignments to a field. Each one turns into a new array or a new object.
4. Move one page or one widget, [inside the app you have](/docs/migrate/into-an-existing-page). Vue can draw it as a custom element, once [its compiler is told of the tag](https://vuejs.org/guide/extras/web-components.html).
5. Turn composables into functions with signals. Most need little more than `.value` replaced by a call.
6. Go through the components from the leaves up, and run `bunx thane check` after each.
7. Copy the scoped styles, and check the short selectors. A rule for `p` or `button` in a Vue parent stops at the child component. In Thane it [reaches the child's elements](/docs/guide/styling) too, so there is no `:deep()`.
8. Move the routes in one step, at the end.
9. Keep the end-to-end tests running all the while. Component tests that use Vue Test Utils [are written anew](/docs/recipes/test-a-component).
