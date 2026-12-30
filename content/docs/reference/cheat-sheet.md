---
title: Cheat sheet
description: Every common form of Thane on one page that prints well, with a component, a store and routes to copy from.
order: 50
checked: 2026-12-30
keywords: [quick reference, summary, print, overview, syntax]
related:
  - /docs/reference/template-syntax
  - /docs/reference/api
  - /docs/reference/cli
  - /learn
---

Three files to copy from, with tables between them. Each name in a table leads to its own page.

## A component {#a-component}

<Example id="cheat-sheet-component" />

| Part | Form |
| --- | --- |
| A component | `export const Badge = defineComponent(() => html…)` |
| With props | `defineComponent<{ label: string; note?: string }>(({ props }) => …)` |
| Used in a template | `${Badge({ label: 'New' })}` |
| With styles or a mount hook | Return `{ template, styles, onMount }` |
| A signal as a prop | Type it `ReadonlySignal<number>`, pass `count`, read `props.count()` |
| Markup as a prop | Type it `Fragment`, place it as `${props.footer}` |
| In the page | `mount(App)`, or `mount(App, { target: element })` |

## State {#state}

| Form | It is |
| --- | --- |
| `const count = signal(0)` | A value. `count()` reads it, `count(5)` writes it |
| `items([...items(), one])` | How an array changes: a new one is written. `items().push(one)` updates nothing |
| `const total = computed(() => price() * count())` | A value worked out from others, and read-only |
| `const draft = linked(() => saved())` | A value that starts from another, may be written, and starts again when that changes |
| `effect(() => { document.title = name(); })` | Work outside the templates. It runs now, and again after each change |
| `onCleanup(() => socket.close())` | In a setup, `onMount` or an effect: undoes it |
| `batch(() => { first('Ada'); last('King'); })` | Two writes, one update |
| `untrack(() => count())` | A read that is not followed |

A store is a module that exports these. There is nothing to register and nothing to provide.

## Templates {#templates}

| Form | It is |
| --- | --- |
| `${name()}` | Text that follows a signal |
| `title=${note()}` | An attribute. `null` and `undefined` leave it out |
| `disabled=${busy()}` | A true-or-false attribute |
| `class:done=${done()}` | A class that comes and goes |
| `style="width: ${size()}px"` | One declaration of a style |
| `@click=${save}` | A handler |
| `@click=${count(count() + 1)}` | An expression that runs on the event |
| `@submit.prevent`, `@keydown.enter` | Modifiers |
| `bind:value=${name}`, `bind:checked=${agreed}` | A field and a signal that follow each other |
| `<input ${field}>`, with `const field = ref<HTMLInputElement>()` | An element: `field.el`, from `onMount` on |
| `${when(open(), A, B)}` | One of two templates |
| ``${when(user(), (u) => html`${u.name}`)}`` | A template while there is a value |
| ``${repeat(items(), (item) => html`<li>${item.name}</li>`, { key: 'id', empty })}`` | A list. Each row is one element |

Everything a template can hold is in [template syntax](/docs/reference/template-syntax).

## Loading and saving {#data}

<Example id="cheat-sheet-data" />

| Form | It is |
| --- | --- |
| `const user = computed(async (signal) => …)` | A value that loads, and loads again when a signal it read changes |
| `user()` | What it loaded, or `undefined` |
| `user.loading()`, `user.error()` | Whether a load is on its way, and what the latest one threw |
| `user.reload()` | Loads again |
| `when(user, A, { loading: B, failed: C })` | The three states. `user` stands without its call here |
| `const save = action(async (name: string) => …)` | A change that is sent. Calling it never throws |
| `save.pending()`, `save.error()` | Whether one is on its way, and what the latest one threw |
| `user.optimistic((now) => …, { key })` | Inside an action: what shows until the save is done |

`fetch` does not throw on a 404 or a 500. Check `response.ok` and throw, or the failure shows as data.

## Routes {#routes}

<Example id="cheat-sheet-routes" />

| Form | It is |
| --- | --- |
| `'/teas/:id': { component: () => import('./pages/Tea.js').then((m) => m.TeaPage) }` | A page in a chunk of its own |
| `definePage('/teas/:id', ({ route }) => …)` | A page that reads `route.params.id` |
| `definePage('/teas/:id', load, ({ data }) => …)` | A page that shows once `load` is done |
| `meta: { title: 'Teas', description: '…' }` | The page's head |
| `search: { page: searchNumber(1) }` | `?page=2` as `route.search.page`, a number |
| `canEnter: () => signedIn() \|\| '/sign-in'` | A guard: `true`, `false` or another path |
| `redirectTo: '/teas'` | A path that has moved |
| `notFound`, `error`, `loading` | Keys of the table, for what their names say |
| `<a href="/teas">` | A link, which stays in the app |
| `'/docs/*'` | A route for a folder and all below it. `route.params['*']` is the rest |
| `href('/teas/:id', { id })`, `navigate('/teas/:id', { id })` | An address, or a visit, with typed parameters |
| `isActive('/teas')`, `currentPath()` | Where the visitor is |

## Texts and the build file {#texts}

| Form | It is |
| --- | --- |
| `content/docs/start.md` | The page `/docs/start`, from Markdown |
| `definePage('/docs/*', loadArticle, …)` | The page that shows the texts of a folder: `${data.title}`, `${data.body}` |
| `listArticles('/docs')` | The texts of a folder, for a menu or a list |
| `[Start](./start.md#install)`, `<SalesChart year={2026} />` | In a text: a checked link, and a component of the app |
| `src/build.ts` with `defineBuild({ pages, texts, files })` | What a build writes besides the app |

## Styles {#styles}

| Form | It is |
| --- | --- |
| ``styles: css`.price { … }` `` or an imported `.css` file | Styles of this component alone |
| `:host { display: block; }` | The component's own element, which is inline until you say so. A whole row of a list is a block |
| `product-card { margin: 0; }` in a parent's styles | A child component, from outside |
| `registerGlobalStyles(reset, theme)` | Styles of the whole page |

## Commands {#commands}

| Command | It does |
| --- | --- |
| `thane init tea-shop` | Makes a project |
| `thane dev` | Serves it, and updates the page as you save |
| `thane check` | Prints every type, lint and template error |
| `thane build --prod` | Writes the app to publish into `dist` |
| `thane build --prod --prerender` | The same, with the content in each page |
| `thane serve --prod` | Serves that build on your machine |

## Five errors to know {#errors-to-know}

| Code | What it says | What to write |
| --- | --- | --- |
| `THANE414` | A signal is used without its call | `${count()}`, and not `${count}` |
| `THANE417` | A value was read once in the setup | Read it in the template, or in a `computed()` |
| `THANE404` | A ternary, `&&` or `.map()` of templates | `when()` or `repeat()` |
| `THANE420` | A load whose failure nothing shows | The `failed` template, or `error()` |
| `THANE434` | A change inside an array or an object | Write a new one |
