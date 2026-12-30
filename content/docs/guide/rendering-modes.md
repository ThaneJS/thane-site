---
title: Rendering modes
heading: Where your pages are rendered
description: Pages are made in the browser, or written by the build and then taken over. Which to choose, what each sends to the reader, and what Thane does not do.
group: Pages
order: 200
status: built-in
since: 0.3.0
checked: 2026-12-30
keywords: [client-side rendering, CSR, SPA, SSR, SSG, static site, islands]
comingFrom:
  react: "`createRoot()` is the usual form here. There is no `renderToString()` and there are no server components."
  vue: "`createApp().mount()` is the usual form. Nothing corresponds to `createSSRApp()`."
  svelte: "SvelteKit with `ssr = false`, or with `prerender = true`."
  solid: "`render()`. There is no `renderToStream()` and no `hydrate()`."
  angular: "`bootstrapApplication()`, or `RenderMode.Client` and `RenderMode.Prerender` of a server route."
do:
  - "Start with pages made in the browser. Changing over is an option of the build."
  - "Prerender pages that are found by a search or opened from a link."
  - "Mount into one element when a server already makes the page."
dont:
  - "Expect HTML that a server makes for each request. Thane has no server part."
  - "Guard your code with checks such as `typeof window`. Components run in a browser only."
  - "Prerender an app behind a login: the build sees it signed out."
related: [/docs/guide/prerendering, /docs/recipes/server-rendering, /docs/recipes/embed-in-a-page, /docs/guide/head-and-seo, /docs/concepts/what-ships]
---

Where does the HTML of a page come from? A server can make it for each visitor, a build can write it once, or the visitor's browser can put it together. The answer decides what is on the screen before your script has run, and what machines can read. Thane renders in the browser, and its build can write the first view into the file.

<Example id="rendering-modes" />

This paragraph did not exist until your browser made it. It holds a time, a width and a list of languages that no server was asked for.

## Three ways {#three-ways}

| | Made in the browser | Prerendered | In a page that exists |
| --- | --- | --- | --- |
| You write | `mount(App, { routes })` | The same, built with `--prerender` | `mount(App, { target })` |
| The file holds | A head and a script | Head, content and styles | What your server sent |
| First on the screen | When the script has run | When the file has arrived | At once, without your part |
| Without scripts | Nothing | The content | The page around it |
| Suits | Apps behind a login, tools, editors | Sites, shops, documentation | A shop or a CMS that needs one live part |

Your components are the same in all three. You choose in the entry file or on the command line, and can change it later.

## Made in the browser {#in-the-browser}

This is what you get without choosing. The server sends one small file, the browser fetches the script, and the script draws the page. Any host for static files will do, since nothing runs on it.

The cost is the wait before the first content, which is long on a slow phone. A program that reads only HTML sees an empty body, although [the head is there](/docs/guide/head-and-seo#crawlers).

## Written by the build {#prerendered}

`thane build --prod --prerender` opens every page once, in a browser on your machine, and writes what it shows into the page's file. A reader sees the page as soon as the file is there. The app then puts its own content in that place.

It fits pages that look the same for everyone at first. What differs from reader to reader, or comes from a server, is filled in when the app starts. [Prerendering](/docs/guide/prerendering) has the details.

## In a page that exists {#in-a-page}

Many pages are made by something else already: a shop system, a CMS, a template in PHP. Give `mount()` an element of that page, and Thane works in there and nowhere else:

<Example id="rendering-modes-in-a-page" />

`props` hands over what the server knows. In a real page you would read the number from a `data-` attribute of the element. [Embed in a page](/docs/recipes/embed-in-a-page) shows that, and how to take a component away again.

## HTML from a server, for each request {#on-a-server}

Thane does not do this. There is no function that turns a component into a string, and components expect a document to work in.

Pages that have to be complete in HTML and different for each request are the case for it: a search result, a feed, a shop with a hundred thousand products. A framework with a server part serves you better there, or a server that makes the HTML and [mounts components into it](#in-a-page). [Server rendering](/docs/recipes/server-rendering) compares the ways to get close.

## Common mistakes {#common-mistakes}

**Choosing by habit.** Prerendering a tool that people open after signing in gains nothing, as the build can only write the login page. Leaving it out on a public site costs readers a wait that they did not need to have.

**Reading the clock while prerendering.** The build opens the page today, so today's date is in the file. It is right again when the app has started. [Take-over](/docs/guide/prerendering#take-over) shows what a reader sees in between.

## Limits {#limits}

- **No rendering on a server,** no streaming and no server functions.
- **One way for the whole build.** `--prerender` writes every page it knows. You cannot choose it for some routes and not for others.
- **A page with a parameter in its address is made in the browser,** unless [the build file](/docs/guide/build-file#pages) names it.
