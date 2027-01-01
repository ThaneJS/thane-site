---
title: Upgrade to 0.7
description: "From 0.6 a component that is a whole branch, row or slot loses the template around it. From 0.2.0 it is eleven steps, with old and new forms."
order: 20
checked: 2027-01-01
keywords: [migration, breaking changes, upgrade, update, codemod, whenElse, mount]
related:
  - /docs/reference/renamed-apis
  - /docs/project/releases
  - /docs/project/versioning
  - /errors
---

From 0.6 one way of writing goes, and `thane check` prints the line that takes its place. Each older version adds a little to that. An app on 0.2.0 goes through the [eleven steps](#from-0-2) below.

## From 0.6 {#from-0-6}

```pm
add thane@latest
```

Bun stays at 1.5.0. Run `thane check` once. It names two things, each at its line:

- **A template around one component and nothing else** ([THANE019](/errors/thane019)). Where a component is a whole branch of a `when()`, a whole row or a whole slot, write its call: `when(open(), Card({ user }))`. The same goes for a template around one `when()`. The message has the line to write.
- **A component, a `when()` or a `repeat()` that is called in code** ([THANE403](/errors/thane403)), such as one that is held in a `const`. It built before, and the page stopped with `Card is not a function`.

The page stays as it was, with one exception. A component as a whole row is a block, and in a template of its own it was inline. Look at such a list once, if the component's styles set no `display` on `:host`.

## From 0.5 {#from-0-5}

The command is the same. What is above is yours too, and a production build writes more than before:

- **`sitemap.xml` and `robots.txt`,** when the site's `meta` has a `siteUrl`. If you have a file of your own with one of these names in `public`, that one is used. [The list of pages](/docs/guide/head-and-seo#sitemap) says what is in it.
- **The right head in a prerendered page.** What `setMeta()` gives was missing in the file, and is there now. Look at the title of such a page once.

One check is new. A field that no route has is an error, such as `title` beside `component`. It never did anything, as [the head of a page](/docs/guide/head-and-seo) is in the route's `meta`.

Two new things may replace scripts of your own: [texts in Markdown](/docs/guide/markdown) for pages that are written, and [the build file](/docs/guide/build-file) for files that you add to `dist/`.

## From 0.4 {#from-0-4}

The command is the same. What is above is yours too, and three more things are different around the app:

- **`thane generate component` takes the name as you export it.** Write `src/app/UserCard` where you wrote `src/app/user-card`. The files go into a `components` folder, and [the command's page](/docs/reference/cli#generate) says where exactly.
- **New projects name their files in another way.** A component is `components/UserCard.ts`, where it was `user-card.component.ts`. The build does not look at the names, so a project with the older ones works as before. [Project layout](/docs/start/project-layout) has the new ones, for when you want to rename yours.
- **`thane build --prerender` writes a page only with your app on it.** It opens a page again when a file did not arrive, and waits for an app that starts late. A page without the app used to be written empty, and is now left and named in the log.

From 0.4.0 you also get a fix that came with 0.4.1, for a fault that could lose what a person had typed. A `linked()` signal over a `computed()` that makes a list or an object could go back to its first value after a write to another signal.

## From 0.3 {#from-0-3}

The command is the same, and Bun stays at 1.5.0. What is above is yours too, and one thing changes in the app: a component that is a whole row of a list. It stood in a `<div>`, and now has an element of its own, as it has everywhere else. This list makes `<ui-card>` rows:

```ts unchecked="one call, without the component around it"
repeat(cards(), (card) => UiCard({ card }), { key: 'id' });
```

If your app has such a list, look for two things:

- **A rule or a script that finds the rows as `div`.** Name the element: `.list > div` becomes `.list > ui-card`.
- **A rule for `ui-card` in a parent's styles or in the global ones.** It applies to the rows as well now.

The rows are still blocks, one below the other. `thane check` cannot see either of the two, so look at the page. What it may report is a row whose markup a browser would rebuild, such as a `<div>` in a `<p>` (`THANE009`). Such a list failed on its first row before.

## From 0.2.0 {#from-0-2}

Most of it is mechanical: imports, the call of `mount()`, and three template helpers. The rest is what the new checks find, and some of that was wrong on the page before. Plan for the second part.

Start on a branch, with everything committed. The steps are in an order that keeps the list of errors short.

## 1. Update Thane and Bun {#update}

Each release of Thane builds with one version of Bun, and prints it with `thane --version`. Install both, and write the version of Bun into `engines.bun` of your `package.json`:

```pm
add thane@latest
add-dev bun@1.5.0
```

A component library that was compiled with 0.2.0 has to be published again before you can use it. Do the libraries first.

## 2. Look at `tsconfig.json` {#tsconfig}

Projects are checked by TypeScript 7, which has removed `baseUrl`, `moduleResolution: "node"` and `target: "ES5"`. The shortest file that works extends Thane's own:

```json title="tsconfig.json"
{
  "extends": "thane/tsconfig.json"
}
```

Take `"types": ["thane/client"]` out if you have it, and delete what 0.2.0 generated: the folder `.thane/router-types` and any `__thane-router.generated.d.ts`. A `declare module 'thane'` with a `Register` interface goes too.

## 3. Clean up scripts and the config file {#scripts}

| 0.2.0 | Now |
| --- | --- |
| `thane typecheck` | `thane check` |
| `thane dev --prod` | `thane serve --prod` |
| `--target`, `--app`, `"target"`, `"app"` | Take them out |
| `"base": "shop"` | `"base": "/shop/"`: it starts with a `/`, `http://` or `https://` |
| `import … from 'thane/compiler'` | Build with the `thane` command. The module is gone |

An output folder that holds your sources is refused now. Give `--out` a folder of its own.

## 4. Add the imports {#imports}

`html`, `css`, `when`, `repeat`, `navigate`, `navigateBack` and `currentPath` were global. Import them, under their own names:

```ts unchecked="import lines, which do nothing alone"
import { css, defineComponent, html, repeat, signal, when } from 'thane';
import { currentPath, navigate, navigateBack } from 'thane/router';
```

Run `thane check` now. From here on it tells you where the remaining steps apply.

## 5. Change the call of `mount()` {#mount}

```ts unchecked="the call of 0.2.0, which has another shape now"
mount({ component: App, target: document.querySelector('#app') });
mount({ component: App, router: { routes } });
```

```ts unchecked="two calls for two kinds of app, without the rest of the file"
mount(App, { target: document.querySelector<HTMLElement>('#app')! });
mount(App, { routes });
```

An app with routes also moves its outlet. In place of an element with `id="router-outlet"`, put `<router-outlet></router-outlet>` into the template of `App`. A table of routes without a shell is `mount(routes)`.

## 6. Rewrite conditionals and lists {#templates}

`whenElse()` is `when()` with a second template, and `when()` is no longer written inside a tag:

```ts unchecked="the forms of 0.2.0, which the compiler refuses now"
html`
  ${whenElse(open(), html`<p>Open</p>`, html`<p>Closed</p>`)}
  <p ${when(late())}>The train is late.</p>
`;
```

```ts unchecked="a template on its own, which belongs in a component"
html`
  ${when(open(), html`<p>Open</p>`, html`<p>Closed</p>`)}
  ${when(late(), html`<p>The train is late.</p>`)}
`;
```

A list names its options:

<Example id="upgrading-list" />

## 7. Rename components, and make pages of those with a route {#components}

The selector comes from the name of the variable now, and a component that reads the route is a page:

```ts unchecked="the calls of 0.2.0, which took a selector"
export const UserPage = defineComponent('user-page', ({ route }) => html`<h1>${route.params.id}</h1>`);
```

```ts unchecked="one page, whose pattern has to be in a route table"
export const UserPage = definePage('/users/:id', ({ route }) => html`<h1>${route.params.id}</h1>`);
```

A component below the page has no `route`. Pass it what it needs as a prop. The type `ComponentHTMLSelector<P>` is `Component<P>`, and `mountComponent()` is `mount()`.

## 8. Update the route table {#routes}

A lazy page names its export, and what was `title` is part of `meta`:

```ts unchecked="an entry of 0.2.0, whose loader gave the whole module"
const about = { component: () => import('./pages/About.js'), title: 'About' };
```

```ts unchecked="one entry, without its table"
const about = { component: () => import('./pages/About.js').then((m) => m.AboutPage), meta: { title: 'About' } };
```

Two things change without an edit. Parameters arrive decoded, so take out a `decodeURIComponent()` around them. And a click on a plain `<a href="/about">` stays in the app, where it loaded the page again: a link that has to reach the server gets `rel="external"`.

## 9. Update the stylesheets {#styles}

The class of a component's element belongs to Thane now. A rule for the component `ProductCard` addresses the element:

```diff
-.product-card { margin: 0; }
+product-card { margin: 0; }
```

A component named like an HTML element, such as `Header` or `Dialog`, gets an element of its own, `<header->`. The browser's styles for the real one are no longer there: write `:host { display: block; }`.

## 10. Work through what the check finds {#check}

`thane check` now lists the reactive mistakes that 0.2.0 built. These come up in older code:

| Code | It means | Write |
| --- | --- | --- |
| `THANE417` | A value read once in the setup | A `computed()`, or read it in the template |
| `THANE423` | A load written by hand | `computed(async (signal) => …)` |
| `THANE420`, `THANE421` | A failure that nothing shows | The `failed` template, or `error()` |
| `THANE434` | A change inside an array or an object | A new value |
| `THANE428` | A clean-up that is returned | `onCleanup()` |

A type error stops the build as well, where 0.2.0 printed it and went on. With a large app you may want to ship before every finding is dealt with. Turn a rule into a warning for that time, as in `"lint": { "THANE423": "warning" }`, and `"strictTypeCheck": false` does the same for type errors.

## 11. Look at the pages {#look}

Four things behave in a new way, and no check reports them:

- **Spaces.** A space you wrote between two tags is on the page now. A line break between two tags is not.
- **Empty attributes.** `null` and `undefined` leave an attribute out, where the word `undefined` was written before.
- **Effects.** One runs once for a `batch()`, and after the page has been updated. Code that counted on two runs, or on the older page, needs a look.
- **Ownership.** A computed or an effect that a setup makes ends with its component, where it went on running before. One that should live longer belongs in a store.

If you work with a coding agent, copy `node_modules/thane/AGENTS.md` to the root of the project. The package has not had this guide before, and an agent without it may write the forms of 0.2.0.

Everything else that changed is in the [release notes](/docs/project/releases), and the renamed names alone are in [renamed APIs](/docs/reference/renamed-apis).
