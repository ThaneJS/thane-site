---
title: Two addresses
description: Turn one long page into two, with the header and the footer around both.
learned: "`defineRoutes()` says which page an address shows, and `<router-outlet>` is where the page goes."
open: routes.ts
---

The app was one long component. It has been taken apart for you, with nothing new in it: `pages/Teas.ts` has the list,
`pages/Basket.ts` the basket, and `components/Shell.ts` what stands around them. The shell still shows both pages, one below
the other.

Three changes give each its own address. In `routes.ts`, put the basket beside the teas:

```ts unchecked="a part of the answer"
'/basket': { component: () => import('./pages/Basket.js').then((m) => m.BasketPage) },
```

In the shell, the two calls inside `<main>` become the place where the page of the moment goes, and the header gets two
links. The imports of the pages go.

```ts unchecked="a part of the answer"
<nav><a href="/">Teas</a> <a href="/basket">Basket</a></nav>
```

```ts unchecked="a part of the answer"
<main><router-outlet></router-outlet></main>
```

And `main.ts` hands the routes to the shell: `mount(Shell, { routes })`.

Add a tea and follow the link to the basket. The basket still has it, as the store belongs to no page. The page was not
loaded again either: a plain `<a>` to one of your routes stays in the app.
