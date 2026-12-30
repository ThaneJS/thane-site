---
title: Sign users in and out
heading: Authentication in Thane
description: One store holds the session. The server decides who it is, a cookie the page cannot read carries it, and signing in loads the session again.
group: App concerns
order: 2000
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "An `AuthContext` with a `useAuth` hook, or Auth.js with `useSession`."
  vue: "A Pinia store for the user, or `useUserSession` in Nuxt."
  svelte: "`locals.user` from `hooks.server.ts`, or a `.svelte.ts` module with the user in `$state`."
  solid: "A context with a resource for the session, or `query` and `action` of Solid Router."
  angular: "An `AuthService` in the root injector, with an `HttpInterceptorFn` for the token."
related: [/docs/recipes/protected-routes, /docs/guide/shared-state, /docs/guide/saving-data, /docs/guide/forms, /docs/concepts/security-model]
---

Who is signed in is a question for the server. The page asks it once, keeps the answer in a store, and asks again when somebody signs in or out.

<Example id="authentication" />

Try a wrong password first. `services/Auth.ts` stands in for the server, and each of its functions is one request in a real app.

## How it works {#how-it-works}

**The session is loaded like any data.** `session` is a `computed(async …)` in a store, so there is one for the whole app. Until the answer is there, `session()` is `undefined` and nobody knows who it is. After that, `user` is a person or `null`. The page has a state for each of the three, and no visitor sees a sign-in form for a moment before their own name.

**Signing in is an action.** `signIn` posts the password and then loads the session again. The name on the page is therefore what the server says, and never what the form assumed. `signIn.pending()` turns the button off meanwhile, and `signIn.error()` is the sentence under the form.

**No token is in the page.** The server answers a sign-in with a cookie that is `HttpOnly`, `Secure` and `SameSite=Lax`. The browser sends it with each request to your own site, and no script can read it. In the API file that takes nothing more than an ordinary `fetch`:

```ts title="src/app/services/Auth.ts" unchecked="it talks to the reader's own server"
export const signIn = async (email: string, password: string): Promise<void> => {
  const response = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (response.status === 401) throw new Error('The email or the password is wrong.');
  if (!response.ok) throw new Error('Signing in does not work right now. Try again later.');
};
```

**The form is a component of its own.** `when()` takes it away on success, and what was typed goes with it. No line has to clear the password.

## Variations {#variations}

### Sign in with another service {#another-service}

With OAuth, signing in is a page of somebody else. Send the browser there with a link to your own server, `<a href="/api/sign-in/github" rel="external">`. The `rel` tells the router and the check that the address is not a page of the app. The server handles the way back and sets the same cookie. The app then starts afresh, and `session` finds the user.

### The session has ended {#session-ended}

A cookie runs out while a tab is open. The next request answers `401`, and the app still shows a name. Handle that where all requests pass:

```ts title="src/app/services/Request.ts" unchecked="it talks to the reader's own server"
import { session } from '../stores/Session.js';

export const request = async (address: string, init?: RequestInit): Promise<Response> => {
  const response = await fetch(address, init);
  if (response.status === 401) session.reload();
  return response;
};
```

`reload()` asks who it is, the answer is nobody, and every part of the page that reads `session()` follows. The request for the session itself must not go through this function, or a `401` there would ask again without end.

### The other tab {#the-other-tab}

Someone who signs out in one tab expects it in all of them. `new BroadcastChannel('session')` carries a message between the tabs of a site: post one in `signOut`, and call `session.reload()` when one arrives.

## Pitfalls {#pitfalls}

- **Hiding is not protecting.** A `when(isAdmin(), …)` decides what is shown. Anyone can call the address behind a button, so the server has to check each request.
- **Do not keep a token in `localStorage`.** Every script on the page can read it, one from a compromised package among them.
- **Tell nobody which half was wrong.** "The password is wrong" confirms that the email has an account.
- **Other stores keep the last user's data.** The basket of the one who left is still in its signal. Empty such stores in `signOut`, or load the page again with `location.assign('/')`, which clears everything.

## Accessibility {#accessibility}

`autocomplete="username"` and `autocomplete="current-password"` let password managers fill the form in, which many people depend on. Never block pasting. The error is a `role="alert"`, so it is read out without moving the focus.
