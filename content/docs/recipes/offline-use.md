---
title: Make the app work offline
heading: Offline use of a Thane app
description: A service worker keeps the app on the device, so that it opens without a connection. A signal tells the page when there is none.
group: App concerns
order: 2050
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`vite-plugin-pwa` or `next-pwa`, which write a service worker with Workbox."
  vue: "`vite-plugin-pwa` or `@vite-pwa/nuxt`."
  svelte: "`src/service-worker.ts` with the lists of `$service-worker`."
  solid: "`vite-plugin-pwa`."
  angular: "`@angular/service-worker` with `ngsw-config.json`."
related: [/docs/recipes/caching-headers, /docs/recipes/save-on-the-device, /docs/recipes/static-assets, /docs/guide/saving-data]
---

Two things are missing when the train enters a tunnel. The app does not open, because its files come from a server, and an app that is open does not say why nothing is saved. The second is a few lines:

<Example id="offline-use" />

The first needs a service worker, which is a script that the browser runs beside the page and asks for each file. Thane does not write one for you. This one has been tried with a Thane app and a server that was switched off.

## How it works {#how-it-works}

### The worker {#the-worker}

It lies in `public`, so that it ends up at `/sw.js`. Its place decides which addresses it may answer for:

```js title="public/sw.js" unchecked="a service worker: it is copied as it is, and runs beside the page"
const CACHE = 'teas-v1';
const HASHED = /-\w{8}\.js$/;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add('/')));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** What the server sends, with a copy kept for the next time there is none */
const fromNetwork = async (request, keptAs = request) => {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(keptAs, response.clone());
  }
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    // Every address of the app is the same page
    event.respondWith(fromNetwork(request, '/').catch(() => caches.match('/')));
  } else if (HASHED.test(url.pathname)) {
    // The name changes with the content, so a copy is never out of date
    event.respondWith(caches.match(request).then((kept) => kept ?? fromNetwork(request)));
  } else {
    event.respondWith(fromNetwork(request).catch(async () => (await caches.match(request)) ?? Response.error()));
  }
});
```

It treats three kinds of request differently:

- **A page** comes from the network when there is one, so a new version arrives at once. Otherwise it comes from the copy.
- **A script of the build** has a hash in its name. The copy is as good as the server's, and saves the request.
- **Everything else** is asked for first and remembered for bad times. Pictures and the answers of your API are among it.

### The registration {#the-registration}

<Example id="offline-use-register" codeOnly />

```sh
THANE_OFFLINE=on bunx thane build --prod
```

A service worker needs HTTPS. `localhost` is the exception.

### The page {#the-page}

`navigator.onLine` and its two events are written into a signal by `stores/Connection.ts`, and every component can read `online()`.

## Variations {#variations}

### An icon on the home screen {#installable}

A web app manifest makes the site installable. It is a file in `public` and a line in `index.html`:

```json title="public/manifest.webmanifest"
{
  "name": "Tea shop",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "icons": [{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }]
}
```

```html title="index.html"
<link rel="manifest" href="/manifest.webmanifest" />
```

### Orders that wait {#a-queue}

To let people order in the tunnel, keep the orders in [a signal that is saved on the device](/docs/recipes/save-on-the-device), and send them when `online()` becomes true. The server has to recognise an order that arrives twice, by an id that the page makes. This is the hard part of working offline, and no framework takes it from you.

## Pitfalls {#pitfalls}

- **The first visit is not complete.** The worker starts after the page has loaded, so the scripts of that visit have passed it by. The app opens offline from the second visit on, and a page that was never opened is not there.
- **`navigator.onLine` is an optimist.** It is true on a Wi-Fi that leads nowhere. Take `false` as a fact and `true` as a chance, and handle requests that fail as well.
- **A wrong worker is hard to get rid of.** It is on the devices of your users and answers before your server does. Keep `/sw.js` at its address for good. To remove it, publish one that empties the caches and calls `registration.unregister()`.
- **Do not register it while you work.** You would look at yesterday's files. That is what the variable is for.
- **Answers of the API are kept too.** On a shared computer that is somebody else's data. Leave `/api/` out of the worker, or delete the cache when the user signs out.

## Accessibility {#accessibility}

The `role="status"` is there from the start, and only its text changes. Screen readers announce the change that way. A disabled button does not say why it is disabled, so the sentence above it does.
