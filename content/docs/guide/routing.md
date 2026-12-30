---
title: Routing
heading: Pages and routing
description: Declare the pages of an app, link between them, read parameters and search values, load a page's data before it shows, and handle what is missing.
group: Pages
order: 180
status: built-in
since: 0.2.0
checked: 2026-12-30
errors: [THANE437, THANE409]
keywords: [router, navigation, URL parameters, query string, useParams, loader, 404]
comingFrom:
  react: "React Router's `createBrowserRouter()` with a `loader` for each route. There is no `<Link>`: a plain `<a href>` navigates."
  vue: "Vue Router's `createRouter()`. `<router-outlet>` is `<RouterView>`, and there is no `<RouterLink>`."
  svelte: "SvelteKit's routes, but in one table and not in folders. The load of a page is its `load` function."
  solid: "Solid Router's `<Route>` with `preload`. Routes stand in a table and not in JSX."
  angular: "`provideRouter(routes)`. `resolve` is the page's load, `canActivate` is `canEnter`, and there is no `routerLink`."
do:
  - "Load each page with `() => import('./pages/Teas.js').then((m) => m.TeasPage)`."
  - "Link with a plain `<a href>`, and build an address with parameters by `href('/teas/:id', { id })`."
  - "Declare search values with `search`, and read them parsed from `route.search`."
  - "Load what a page is about in `definePage()`, and return `null` when it does not exist."
dont:
  - "Use a click handler with `navigate()` where a link would do."
  - "Put an address together by hand: `'/teas/' + id` is not encoded, and not checked."
  - "Nest routes in the table. Shared parts of pages are components."
  - "Expect a page to stay mounted when its parameters change."
related: [/docs/guide/head-and-seo, /docs/recipes/guards-and-redirects, /docs/recipes/active-links, /docs/recipes/not-found-and-error-pages, /docs/recipes/filters-in-the-url]
---

With a router, each page of an app has an address. Links, the back button, bookmarks and shared links then work as people expect. Thane's router comes with the package, in `thane/router`, and an app that does not import it does not ship it.

<Example id="routing" />

Follow a tea, go back, and try the one that is sold out. The navigation around the pages is mounted once, and only the part below it changes.

## The table {#the-table}

All addresses stand in one object, the argument of `defineRoutes()`. Each key is a path, and each `component` is what shows there:

| Key | When it shows |
| --- | --- |
| `'/about'` | At that address |
| `'/teas/:id'` | At `/teas/` and one more part, whatever it is |
| `'/docs/*'` | At `/docs` and every address below it that no other route has |
| `'/*'` | At every address that no other route has, for a page with a load. See [One route for a folder](#folders) |
| `'notFound'` | At every other address. It has to be there |
| `'error'` | When a page could not be loaded or shown |

An exact path is tried before those with parameters. `/teas/new` therefore finds its own page, although `/teas/:id` would match too.

The nearest folder comes last.

A route may hold the component itself, or a function that imports it. With the function the page's code is a file of its own, which is fetched when someone goes there. [Code splitting](/docs/guide/performance#code-splitting) has more on that.

`mount(Shell, { routes })` starts the app. The shell is the component around the pages, and its `<router-outlet>` is where they go. Without a shell, `mount(routes)` puts the pages into the body.

## Links {#links}

Write a link as you would in any HTML page. The router sees the click, and changes the page without loading the document again. Opening in a new tab, copying the address and pressing Ctrl all work, because it is an ordinary link.

For an address with parameters there is `href()`. It takes the pattern and the values, encodes them, and is typed from your table: `href('/teas/:id', {})` does not compile, and a path that no route has does not either.

To change the page from code, after a save for instance, call `navigate()` with the same arguments. `navigateBack()` is the back button. For marking the link to the present page, see [Active links](/docs/recipes/active-links).

## Parameters and search values {#parameters}

What comes after the `?` is part of the address too, and it is text that anyone can edit. A route says which values it reads and how each is parsed:

<Example id="routing-search" />

Follow **A bad link**: it asks for `sort=colour`, which is not a choice, and the page falls back to `leaves`. There is no wrong value for the page to deal with.

| Parser | Gives |
| --- | --- |
| `searchString()` | The text, or `undefined` |
| `searchNumber(100)` | A number, and `100` when there is none or it is not one |
| `searchFlag()` | `true` when the name is there |
| `searchOneOf(['leaves', 'price'], 'leaves')` | One of the list, and `leaves` for anything else |

A page that reads its address is made with `definePage()`, whose first argument is its pattern. From the pattern comes the type: `route.params.from` is a string, already decoded. In `route.path` you have the address as the browser writes it. Open the ferry to Göteborg to see the two side by side.

A new parameter or a new query mounts the page again, with a fresh setup. For a filter that changes while someone types, that is too much, and [Filters in the address](/docs/recipes/filters-in-the-url) shows the other way.

### One route for a folder {#folders}

A key that ends in `/*` takes all addresses below it, however many parts they have. The rest of the address is `route.params['*']`: `guide/signals` at `/docs/guide/signals`, and empty at `/docs`. A link to such a page is made like the others, `href('/docs/*', { '*': 'guide/signals' })`.

It is made for pages that something else lists, such as [texts in Markdown](/docs/guide/markdown). `/*` alone needs a page with a load, because only the load can tell that there is nothing at an address. It returns `null` then, and the `notFound` page shows.

## Load a page before it shows {#page-loads}

Most pages are about one thing that a server has. Give `definePage()` a second function that fetches it, and the setup gets the result as `data`:

<Example id="routing-load" />

Monday and Thursday load for a second. The list stays on the screen all that time, and then the next page is there as a whole. The page needs no loading state, and `data` is never `undefined`.

| The load | What shows |
| --- | --- |
| Returns a value | The page |
| Returns `null` or `undefined` | The `notFound` page, at the same address |
| Throws | The `error` page, with what was thrown in `route.error` |

The load gets the route and an `AbortSignal`. Give the signal to `fetch`, and a request ends when the visitor clicks elsewhere before it is answered.

What can change while the page is open, such as a list with a filter, is [an async computed](/docs/guide/loading-data) in the setup.

### When the app has the data already {#without-a-load}

A page whose data is in the app needs no load. It looks the thing up by its parameter, and `when()` shows a text of the page's own if there is none:

```ts unchecked="a part of the product page of the pottery shop"
export const ProductPage = definePage('/products/:id', ({ route }) => {
  const product = products.find((one) => one.id === route.params.id);

  return html`
    ${when(
      product,
      (piece) => html`<h1>${piece.name}</h1>`,
      html`<p>We have no such piece. <a href="/">See all of them</a></p>`,
    )}
  `;
});
```

The whole page is in [the pottery shop](/examples/basic-store).

## While a page is on its way {#loading-bar}

After 200 milliseconds a thin bar appears at the top of the window, until the page is there. An app has it as soon as one of its pages has a load. The `loading` key of the table changes its colour, its height or how long it waits. With `loading: false` there is none, and `loading: { component }` shows a component of yours.

The page before stays as it was, and can still be used. If the visitor follows another link in the meantime, the newer one wins.

## Common mistakes {#common-mistakes}

Links break when a page is renamed, and nobody notices until a visitor does. The check compares every path that is written in the app with the table:

<Example id="routing-dead-link" />

For an address on the same host that something else answers, add `rel="external"` to the link. Paths that end in a file name, such as `/prices.pdf`, are left alone.

## Limits {#limits}

- **Routes do not nest.** There is one outlet and one table. A layout that several pages share is a component that each of them calls: see [Nested layouts](/docs/recipes/nested-layouts).
- **A first part cannot be a parameter,** so `/:user` is refused. `/*` takes such addresses, with a load that knows which users there are. A `*` stands at the end of a path and nowhere else.
- **The app has to be at the root of its host.** The build's `--base` changes the addresses of the scripts only. The router still compares the whole path. See [Base path](/docs/recipes/base-path).
- **The focus stays where it was** after a navigation. A page that should be read out from its heading [moves the focus itself](/docs/recipes/manage-focus).
- **A host has to send the app for every address.** What that means for a static host is in [Fallback pages](/docs/recipes/fallback-pages).
