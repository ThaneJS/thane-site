---
title: Mark the active link
heading: Mark the active link in Thane
description: markActiveLinks() puts aria-current on the link to the page on screen, and isActive() with a pattern keeps a whole section marked.
group: Routing
order: 840
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [NavLink, current page, aria-current, navigation menu, active class]
comingFrom:
  react: "`<NavLink>` of React Router, with its `isActive` and `end`."
  vue: "`<RouterLink>`, with `router-link-active` and `router-link-exact-active`."
  svelte: "Comparing `page.url.pathname` in SvelteKit, and writing `aria-current` yourself."
  solid: "`<A>` with `activeClass` and `end`."
  angular: "`routerLinkActive` and `routerLinkActiveOptions`."
related: [/docs/guide/routing, /docs/guide/classes-and-styles, /docs/recipes/nested-layouts, /docs/recipes/typed-routes]
---

There is no link component in Thane. Links are `<a href="…">`, and what marks the present one is a single call in the entry of the app. Open "Harbour bowl" from the work page: "Work" stays marked although the address is another.

<Example id="active-links" />

## How it works {#how-it-works}

**`markActiveLinks()` is called once,** in `main.ts` before `mount()`. Each time a page is on screen, it goes through the links of the document. Those that lead to the present path get `aria-current="page"`, and the others lose it. That includes links in the footer, in the text, and in a page that has only now appeared.

**The style hangs on the attribute.** `a[aria-current='page']` is what a screen reader reads, and the same thing colours the link. There is no class that could disagree with it.

**`isActive('/work/*')` covers a section.** The link to `/work` is not the link to `/work/harbour`, so `markActiveLinks()` leaves it alone there. The pattern with `/*` is true for the path itself and for all below it. In `class:within=${…}` it follows every navigation, because it reads the router's path.

`isActive()` takes the patterns of your route table and nothing else. `isActive('/wrok/*')` is a type error.

## Variations {#variations}

### Mark by hand {#by-hand}

Without `markActiveLinks()`, a link can mark itself: `aria-current=${isActive('/work') ? 'page' : null}`. `null` leaves the attribute out. For a menu of three links in one place this is as good.

### Show where you are above the page {#breadcrumbs}

`currentPath()` is the path as text. A row of breadcrumbs can split it, and gives each part a link. Read the names from your data and not from the address: `harbour` is an id, and "Harbour bowl" is what people know.

### Tabs that are links {#tabs-as-links}

Three views of one page with an address each are links with this marking, and need no `role="tablist"`.

## Pitfalls {#pitfalls}

- **`/*` on the front page.** `isActive('/*')` is true everywhere. For "Home", let the exact match do it.
- **Comparing text.** `currentPath() === '/work'` is false when somebody arrives at `/work/`. `isActive('/work')` allows for the slash at the end.
- **A query makes no difference.** The marking goes by the path. Two links to `/products?sort=price` and `/products?sort=name` are both marked. Compare `route.search` in the page for such a case.

## Accessibility {#accessibility}

`aria-current="page"` is announced along with the link, as "current page" in most screen readers. Colour alone is not enough to show it to everyone else, so the example has a line under the link too.

"Work" on the page of a bowl has only the class. It is not the present page, so it should not claim to be. If you want to say it, `aria-current="true"` means "the current one of this set".
