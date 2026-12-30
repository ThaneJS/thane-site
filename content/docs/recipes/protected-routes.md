---
title: Protect pages behind a sign-in
heading: Protected routes in Thane
description: A guard asks for the session before the page is loaded, sends a visitor to sign in, and brings them back to where they were going.
group: App concerns
order: 2010
status: built-in
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "A `loader` that throws `redirect`, or a `<RequireAuth>` wrapper in React Router."
  vue: "`router.beforeEach` with `meta.requiresAuth`, or `beforeEnter` of a route."
  svelte: "`redirect` in a `load` function of a layout, or in `hooks.server.ts`."
  solid: "A wrapper component with `<Navigate>`, or a `redirect` in a `query`."
  angular: "A `CanActivateFn` that returns a `UrlTree`."
related: [/docs/recipes/authentication, /docs/recipes/guards-and-redirects, /docs/guide/routing, /docs/recipes/not-found-and-error-pages]
---

Orders and addresses are for customers who have signed in. Somebody who opens `/addresses` without a session should land on the sign-in page, and afterwards on the addresses rather than on the home page.

<Example id="protected-routes" />

Open Orders or Addresses. After signing in you are where you wanted to go. Sign out, and both are closed again.

## How it works {#how-it-works}

**A route has a guard.** `canEnter` runs before the script of the page is fetched. It answers `true`, or the address of another page. `signedIn('/orders')` makes such a function, so each route says in one word that it is protected.

**The guard waits for the session.** On a first visit nobody knows yet who it is. `session.load()` gives a promise of the loaded value, and the router waits for it while the page before stays on the screen. If loading fails, nobody is let in, and the `error` route is shown.

**The way back is in the address.** `href('/sign-in', { next })` makes `/sign-in?next=%2Faddresses`. It survives a reload and a trip to another tab, which a variable would not.

**The way back is one of a list.** The sign-in route declares `next` with `searchOneOf(['/orders', '/addresses'], '/orders')`, so `route.search.next` can be nothing else. Anyone can write a link with `?next=https://…` in it. If the page went wherever that says, your sign-in would send people to a site that imitates you.

**Signing in ends with `navigate()`.** It comes after `session.load()`, since the guard of the next page asks for the same session.

## Variations {#variations}

### Many protected pages {#many-pages}

With twenty of them, a list is a burden. Accept any path of your own site then, and check it before you go there: `new URL(next, location.origin).origin === location.origin`. Looking for a `/` at the start is not enough, as `//example.com` has one and leads elsewhere.

### A page for some users {#roles}

A guard can look at the role as well. Answer `false` for somebody who is signed in and may not enter. They stay on the page they were on, and a first visit shows `notFound`, which does not give away that the page exists:

```ts title="src/app/routes.ts" unchecked="one entry of a route table"
'/admin': {
  component: () => import('./pages/Admin.js').then((m) => m.AdminPage),
  canEnter: async () => (await session.load()).role === 'admin',
},
```

### Not even in the script {#not-in-the-script}

Pages are loaded when they are opened, so a visitor who never gets past the guard does not download them. Their files can be fetched all the same by somebody who knows the name. Secret texts belong in an answer of the server.

## Pitfalls {#pitfalls}

- **A guard runs on the way in, and not afterwards.** When somebody signs out on a protected page, it stays on the screen. The example goes to `/` in `signOut`.
- **The guard protects the page, and not the data.** The server checks every request itself.
- **Do not guard the sign-in page with the same guard.** It would send the visitor to itself. The router gives up after ten redirects in a row, and says so in the console of a development build.
- **A prerendered build has nobody signed in.** The build skips a page whose guard sends it away, names it in the log, and leaves the page without content.

## Accessibility {#accessibility}

A redirect that nobody explains is confusing, most of all when it is only heard. The sign-in page says which page needs the account. Give it a title of its own in `meta` as well, so that the browser's tab and history name it.
