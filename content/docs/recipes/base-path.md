---
title: Deploy under a folder
heading: Deploy a Thane app under a base path
description: Serve the app from example.com/shop/ in place of the root. The base option is for the addresses of the scripts, and the routes carry the folder themselves.
group: Shipping
order: 1810
status: pattern
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "`base` in Vite with `basename` of React Router, or `basePath` in Next.js. Here the routes carry the folder."
  vue: "`base` in Vite with `createWebHistory(import.meta.env.BASE_URL)`. Here the routes carry the folder."
  svelte: "`paths.base` in SvelteKit, with `resolve()` around links."
  solid: "`base` in Vite with the `base` prop of `<Router>`. Here the routes carry the folder."
  angular: "`--base-href`, which writes `<base href>` and is known to the router. Here the routes carry the folder."
related: [/docs/recipes/deploy-to-a-static-host, /docs/recipes/fallback-pages, /docs/guide/routing, /docs/reference/configuration]
---

The company's site is at the root, and the shop is to be at `example.com/shop/`. Two things have to know about the folder: the page, which loads the scripts, and the routes, which are matched against the address.

```json title="thane.config.json"
{
  "commands": {
    "build": { "prod": true, "base": "/shop/" }
  }
}
```

<Example id="base-path" codeOnly />

## How it works {#how-it-works}

**`"base"` is for the scripts.** The build writes it in front of their addresses in each page: `<script type="module" src="/shop/main-5f09if2k.js">`. It does nothing else. An app without routes needs no more than that line.

**The router reads the whole address.** It sees `/shop/basket` and looks for a route with that pattern, so the patterns have the folder in them. That is one word more for each route, and `navigate()`, `href()` and the links are checked against it like any address. A link to the site around the shop gets `rel="external"`, as the check looks for a route with that address otherwise.

**The option is for `build` alone.** `thane dev` and `thane serve` serve the app at the root. With a base, their pages would ask for scripts where there are none, so the config file has the option under `"commands"`. While you work, the app is at `http://localhost:4200/shop`.

**The host gets the contents of `dist`** as its folder `/shop/`, with a fallback for what is below it. On Netlify, for a site of which the shop is a part:

```text title="_redirects"
/shop/*  /shop/index.html  200
```

## Variations {#variations}

### Pages with their own title in the HTML {#pages-of-routes}

A production build writes a page for each route, so that a crawler finds the right title. It puts the page of `/shop/basket` in `dist/shop/basket/`, which is one folder too deep when `dist` itself is served as `/shop/`. The app works regardless, through the fallback, but the titles are missed. Move the pages up after the build:

```json title="package.json"
{
  "scripts": {
    "build": "thane build --prod && cp -R dist/shop/. dist && rm -rf dist/shop"
  }
}
```

### Scripts on another domain {#another-domain}

The base may be a whole address, such as `https://cdn.example.com/shop/`. The page then loads the scripts from there, and that server has to allow it with an `Access-Control-Allow-Origin` header, as module scripts are always fetched that way.

### A subdomain in its place {#a-subdomain}

`shop.example.com` needs none of this. The app is at the root there, prerendering works, and its storage is its own. If you are free to choose, choose that.

## Pitfalls {#pitfalls}

- **Addresses you wrote yourself are left alone.** A `<link rel="icon" href="/favicon.svg">` in `index.html`, or an `<img src="/assets/…">` in a template, still points to the root of the domain. Write `/shop/favicon.svg` and `/shop/assets/…`.
- **`--prerender` finds no pages.** It opens the app at the root of the output, where no route matches, and says so in its log. An app under a folder goes without it for now.
- **Git Bash on Windows rewrites the flag.** `--base /shop/` arrives as a path on your disk, and the build stops with `Invalid base`. The config file does not have that problem.
- **Cookies and storage are shared** with the rest of the domain. A key such as `shop:basket` keeps the two apart.
