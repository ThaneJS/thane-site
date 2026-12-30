---
title: Prerendering
description: Have the build write each page's content into its file. What ends up in the page, how the app takes over, what crawlers see, and what the host needs.
group: Pages
order: 210
status: built-in
since: 0.3.0
checked: 2026-12-30
keywords: [SSG, static generation, hydration, first contentful paint, headless browser, 200.html]
comingFrom:
  react: "The static export of Next.js or Astro, without `hydrateRoot()` and its mismatch warnings."
  vue: "`nuxt generate`, or `vite-ssg`. There is no hydration step."
  svelte: "`export const prerender = true` in SvelteKit, for all routes at once. `entries()` is the field `pages` of the build file."
  solid: "The prerendering of SolidStart, without hydration."
  angular: "`ng build` with `RenderMode.Prerender`, without `provideClientHydration()`."
do:
  - "Build with `thane build --prod --prerender`, and read what the log says about each page."
  - "Set `200.html` as the host's fallback for addresses without a file."
  - "Point `THANE_BROWSER` at a browser where the build finds none, such as in CI."
  - "Give the loading state of a page the size of what replaces it."
dont:
  - "Expect data from your server in the page: the build asks no server."
  - "Expect a page for each value of a parameter, unless `src/build.ts` says which values there are."
  - "Look for a hydration function. The app starts as it always does."
related: [/docs/guide/build-file, /docs/guide/rendering-modes, /docs/guide/head-and-seo, /docs/recipes/deploy-to-a-static-host, /docs/recipes/fallback-pages, /docs/recipes/content-security-policy]
---

A page that is made in the browser is empty until its script has arrived and run. On a slow phone that is a long wait. Prerendering closes the gap: the build opens each page, reads what it shows, and writes that into the page's file.

This component has the three kinds of content that behave differently. The heading is the same for everyone, the seats come from a server, and the date depends on the day:

<Example id="prerendering" />

## Build with it {#build}

It is an option of a production build:

```sh
thane build --prod --prerender
```

When the files are written, the build starts a browser without a window and opens every page. Those are the routes without a parameter, each [text in Markdown](/docs/guide/markdown), and the addresses that [your build file](/docs/guide/build-file#pages) names for the rest. It waits until your app has started and the page has come to rest, for 20 seconds at most, and saves what is there. A page on which no `mount()` has run stays as the build wrote it, and the log says so. To look at the result before you publish it, use `thane serve --prod --prerender`.

The browser is one of your machine: Chrome, Edge or Chromium. Thane does not install one. In CI, or where yours is in an unusual place, give its full path in the environment variable `THANE_BROWSER`.

For a site of hundreds of pages, name a `chrome-headless-shell` there, a Chrome without windows that Google publishes for such work. A site of 202 pages took 7 seconds with it, and 21.5 with the ordinary Chrome on the same machine.

Your code can tell that a build is looking: `document.prerendering` is `true` then, as in a browser that loads a page ahead of a visit. Leave out what is for a visitor alone, such as an animation or a map.

## What is in the page {#what-is-in-the-page}

This is the body that the build wrote for the component above, with the seats fetched from `/api/seats`. It is shortened here and set on several lines:

```html title="dist/index.html"
<nav aria-label="Main"><a href="/">Film</a> <a href="/tickets">Tickets</a></nav>
<main>
  <router-outlet>
    <h2>Playtime, a matinee for all ages</h2>
    <p>Every Sunday at 14:00, with subtitles.</p>
    <p>Counting the seats</p>
    <p>Today is Saturday 26 December.</p>
  </router-outlet>
</main>
```

The heading is as it should be. The seats are not there, because a build asks no server: the page is saved in its loading state, and the log says so.

```text
[post-build] Prerender: /: written while it waits for /api/seats (a build asks no server)
[post-build] Prerendered 2 of 2 page(s)
```

A `fetch` of a file from your own `public` folder is answered. Content that you know when you build, such as the articles of a site, can be in the page that way. Better still, import it.

The date is the third kind. It is the day of the build, and stays in the file until you build again.

The styles of the components are in the page as well, and so is each stylesheet of up to 64 KB. The first view therefore needs one file. Pages get bigger by what they show.

## Taking over {#take-over}

In many frameworks the script goes through the prerendered elements and attaches itself to them, which is called hydration. It works as long as both sides agree on every node. A date, a random number or a window's width is enough to break that.

Thane does not match anything. The app draws its page as on any other visit, and when that is ready it takes the place of the prerendered content in one step. Whatever was different is then right: `Saturday 26 December` becomes today, without a warning and without code of yours.

What a reader did in the meantime is kept:

| Before the app has started | What happens |
| --- | --- |
| Text is typed into a field, or a box is ticked | It is carried into the app's field |
| A field has the focus | The app's field has it afterwards |
| The page is scrolled | It stays where it is |
| A link is clicked | It works, as an ordinary link |
| A form is sent | Nothing is posted |
| A button is clicked | Nothing, as on any page whose script is still on its way |

The price is that the page is made twice, once from the file and once by the app. Prerendering brings the first content forward, and does not save the browser any work.

## What crawlers see {#crawlers}

A program that reads HTML and runs no script gets the page as it is in the file. For the example that is the title, the description, the heading, the navigation and "Counting the seats". Without `--prerender` the same program gets the title and the description, and an empty body.

The build also writes a `sitemap.xml` with every page, when the site's `meta` has a `siteUrl`. In an app with Markdown texts, each page has [a copy as Markdown](/docs/guide/markdown#readers) as well, with what its components show.

So look at a prerendered page as a crawler would: open `dist/index.html` in an editor and read it. If the text you want to be found by is missing, it is loaded from a server, or behind a click.

## What it is worth {#what-it-is-worth}

On a home page measured with and without, first content came after {prerendering/phone.with} in place of {prerendering/phone.without} on a slow phone:

<Chart id="prerendering" />

The gain is the time that the script needs to arrive and run. On a fast machine that is little, and on a slow connection it is most of the wait. The benchmark page has [the method and how to repeat it](/benchmarks/prerendering#method).

## What the host needs {#hosting}

Each page is a folder with an `index.html`, and any static host serves those. Three things are left to set.

**The fallback.** An address without a file, such as `/films/42`, should get `200.html`. That is the app without content. A host that sends `index.html` for it works too, as the page hides its content at any address but its own. [Fallback pages](/docs/recipes/fallback-pages) has the settings.

**The slash at the end.** Some hosts send `/tickets` on to `/tickets/`, because the file is in a folder. That costs each visitor a request, and the address then differs from the canonical link. On Cloudflare `html_handling = "drop-trailing-slash"` turns it off. For a host where you cannot, set `trailingSlash: true` in the site's `meta`.

**The security policy.** Each page has inline styles and one inline script. The script is the same in every build, so a policy can allow it by its hash:

```text
script-src 'self' 'sha256-afJzGhWAfhS8tRgXtMZt5NasInRBgriYf61BF9dmYTs='
```

## Common mistakes {#common-mistakes}

**A layout that jumps.** The seats replace "Counting the seats" when they are loaded. If the two differ in height, everything below moves. Give the loading state the space that the content will need.

**Reading storage in the setup.** `localStorage` works, and is empty for the build. Someone who chose the dark theme on an earlier visit gets the default page first, and theirs when the app has started. Show what depends on storage where such a change does no harm, and see [Dark theme](/docs/recipes/dark-theme) for that case.

## Limits {#limits}

- **The build knows no values of a parameter.** `/films/:id` gets pages when [`src/build.ts`](/docs/guide/build-file#pages) says which films there are. For films that are added between two builds, a server that makes HTML is the better tool.
- **`200.html` has the head of the home page,** with its title and its canonical link. A program that runs no scripts reads those for every address without a file.
- **All or nothing.** The option is for the whole build. A page that shows `notFound`, or that sends the visitor elsewhere, stays as an ordinary build writes it.
- **Other sites are out of reach.** While the build reads a page, scripts, stylesheets, fonts and images from elsewhere are not loaded. A `WebSocket` never connects, and a service worker is never registered.
- **Nobody answers a dialog.** The build closes an `alert()`, a `confirm()` or a `prompt()` as Cancel would, and the log names the page.
- **The app's script grows a little,** by the code that takes over. An app built without the option has none of it.
