---
title: Nest a layout in a layout
heading: Nested layouts in Thane
description: Thane has one router-outlet and no nested routes. A layout component with a slot gives a section its own frame, and the shell can hold what must stay.
group: Routing
order: 800
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [nested routes, child routes, outlet, layout route, sidebar, sub navigation]
comingFrom:
  react: "Nested routes with `<Outlet>` in React Router, or `layout.tsx` in Next.js."
  vue: "`children` of a route with a second `<RouterView>`, or `layouts/` in Nuxt."
  svelte: "`+layout.svelte` with `{@render children()}` in SvelteKit."
  solid: "A `<Route component={Layout}>` with child routes, which gets `props.children`."
  angular: "`children` of a route and a second `<router-outlet>`."
related: [/docs/guide/routing, /docs/recipes/pass-content-into-a-component, /docs/recipes/active-links, /docs/recipes/protected-routes]
---

The account pages share a menu at the side, and the front page has none. The table of routes stays flat for that. A layout is a component, and each page of the section puts its content in it.

<Example id="nested-layouts" />

## How it works {#how-it-works}

**The route table lists whole paths.** `/account`, `/account/orders` and `/account/addresses` are three routes. Nothing is inherited, so the table can be read from top to bottom without working out what a path adds up to.

**The layout takes a slot.** `content` has the type `Fragment`, and the page passes a template of its own. The heading is a prop next to it, because every page of the section has one in the same place. TypeScript complains about a page that forgets either.

**One outlet.** The `<router-outlet>` is in the shell, and the router puts the page there. The page then draws its layout inside.

## Variations {#variations}

### A part that must not start again {#keep-a-part}

Every page mounts its own copy of the layout. For links and a heading nobody can tell. For a menu with a search field it matters: going to the next page would empty the field. Such a part belongs in the shell, shown for the addresses it is about.

<Example id="nested-layouts-kept" />

Type "ma", then open March and May. The text stays, because `isActive('/reports/*')` stays true and `when()` leaves its content alone.

### Three levels {#three-levels}

A layout may use another layout: `AccountLayout` can put its content in a `TwoColumns` of its own. They are components, and nest like any other.

### The same guard for a section {#one-guard}

Routes do not inherit a `canEnter` either. Write the guard once as a function and give it to each route: [protected routes](/docs/recipes/protected-routes) does that.

## Pitfalls {#pitfalls}

- **A second `<router-outlet>`.** The router fills one. Another in a page or a layout stays empty.
- **Loading the same thing on each page.** The name of the customer is on every page of the section, so load it in a store or in the shell. In the layout it would be loaded again on every navigation.
- **State in the layout.** A `signal()` in `AccountLayout` starts over with each page. If something has to last, move it to a store, or move the part to the shell as in the second example.

## Accessibility {#accessibility}

A page with two menus has two `<nav>` elements, and each needs an `aria-label` to be told apart: "Main" and "Account". `markActiveLinks()` in the entry puts `aria-current="page"` on the link to the present page, which the example also uses for the bold type.
