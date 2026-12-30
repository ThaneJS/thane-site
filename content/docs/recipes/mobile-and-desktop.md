---
title: Mobile and desktop apps
heading: Mobile and desktop apps with Thane
description: Thane makes web pages and has no native target. Wrappers that show a web app have not been tested with it. What one would load, and what to try first.
group: Beyond the browser
order: 2100
status: not-supported
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "React Native has no counterpart here. Capacitor, Tauri and Electron load a web build."
  vue: "NativeScript-Vue has no counterpart here. Quasar, Capacitor and Tauri load a web build."
  svelte: "Svelte Native has no counterpart here. Capacitor and Tauri load a web build."
  solid: "Solid's universal renderer has no counterpart here. Tauri and Capacitor load a web build."
  angular: "NativeScript and Ionic have no counterpart here. Capacitor and Electron load a web build."
related: [/docs/recipes/offline-use, /docs/recipes/deploy-to-a-static-host, /docs/recipes/base-path, /docs/reference/browser-support]
---

Thane compiles templates to code that makes HTML elements. There is no version of it that makes native buttons on a phone, as React Native does, and none is hidden behind an option.

What remains is a wrapper: a native app whose window is a browser, with your files in it.

**Thane has not been tested in Capacitor, Tauri or Electron.** To them its output is an ordinary web app, and that is all that can be said today.

## The web app itself {#the-web-app}

Before a wrapper, look at what the browser can do. A site with a manifest and a service worker can be installed from Chrome, Edge and Safari. It then has an icon, a window of its own, and opens without a connection. [Offline use](/docs/recipes/offline-use) has both files, and that recipe has been tried.

What such a site does not have is a place in an app store, or access to everything that a phone offers.

## What a wrapper would load {#what-a-wrapper-loads}

The output of `thane build --prod`, which is the folder `dist`. Each wrapper has one setting for it:

| Wrapper | Setting | Where its documentation says so |
| --- | --- | --- |
| Capacitor | `webDir: 'dist'` in `capacitor.config.ts` | [Configuration](https://capacitorjs.com/docs/config) |
| Tauri | `"frontendDist": "../dist"` under `"build"` in `tauri.conf.json` | [Configuration](https://v2.tauri.app/reference/config/) |
| Electron | A protocol of your own that serves the folder | [`protocol`](https://www.electronjs.org/docs/latest/api/protocol) |

All three were read on 26 December 2026.

While you work, Tauri can show a dev server in its window. Its `devUrl` would be `http://localhost:4200`, with `thane dev` as the `beforeDevCommand`.

## Two things to check first {#what-to-check}

**The files need an address, and not a path on the disk.** A build refers to its scripts as `/main-pch9j8mi.js`. Opened as `file://`, the page stays empty: the browser looks for the script at the root of the disk, and refuses to load modules from there. This is why Electron needs a protocol, registered as `standard`, in place of `loadFile()`. Capacitor serves the folder from `localhost` by default.

**The router reads the path.** It expects `/` when the app starts, and the app's page for every address without a file. If a wrapper starts at `/index.html`, no route matches, and the `notFound` page is shown.

An app without routes has only the first of the two to worry about.

## Pitfalls {#pitfalls}

- **The browser is the system's.** Tauri and Capacitor use the web view of the machine, which can be older than the browser beside it. Compare it with [the browsers that Thane builds for](/docs/reference/browser-support).
- **Links to other sites need a rule.** In a window without an address bar, a visitor who follows one cannot come back. Wrappers have a setting or a plugin that opens them in the real browser.

If you try one of these, the [community page](/community) says where to report how it went.
