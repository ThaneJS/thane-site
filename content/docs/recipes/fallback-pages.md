---
title: Serve the app for every address
heading: Fallback pages for a Thane app
description: A reload on /teas/assam ends in the host's 404 page. Send the app for an address without a file, and give an address that is wrong a real 404.
group: Shipping
order: 1820
status: built-in
since: 0.3.0
checked: 2026-12-30
comingFrom:
  react: "`historyApiFallback` in webpack, or the single-page rewrites that a Vite app needs."
  vue: "The server configuration that `createWebHistory` asks for."
  svelte: "The `fallback` option of `adapter-static`, such as `200.html`."
  solid: "The single-page rewrites that a Vite app needs."
  angular: "The fallback to `index.html` that `PathLocationStrategy` asks for."
related: [/docs/recipes/deploy-to-a-static-host, /docs/recipes/not-found-and-error-pages, /docs/guide/prerendering, /docs/guide/routing]
---

Someone opens a tea in your shop, copies the address and sends it to a friend. The friend gets "Not found" from the host. In the app the click never left the page, and now a server is asked for a file `teas/assam` that does not exist.

The answer is one rule: for an address without a file, send the page of the app, with status 200.

| Host | The rule |
| --- | --- |
| Netlify | `public/_redirects` with `/*  /index.html  200` |
| Cloudflare Workers | `not_found_handling = "single-page-application"` under `[assets]` in `wrangler.toml` |
| Cloudflare Pages | Nothing, as long as there is no `404.html` |
| Vercel | `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` in `vercel.json` |
| GitHub Pages | A copy of `index.html` called `404.html`, which is sent with status 404 |
| nginx | `try_files $uri $uri/index.html /index.html;` |
| `thane serve --prod` | It does this by itself |

## How it works {#how-it-works}

A production build writes a page for each route that has no parameter: `/basket` is `dist/basket/index.html`, with its own title and description in the HTML. [Texts in Markdown](/docs/guide/markdown) have one too, and so has what [the build file](/docs/guide/build-file#pages) names. A host finds that file and sends it. The rule is for everything else, `/teas/assam` among it.

The browser gets the app, the router reads the address, and the route `/teas/:id` shows the tea. When no route matches, it shows the `notFound` page.

All these pages load the same scripts. They differ in the head alone, so it does no harm when a host sends `index.html` for a page that has one of its own. A crawler then reads the wrong title, which is the reason to let files come first.

## Variations {#variations}

### With prerendered pages {#prerendered}

`thane build --prod --prerender` puts the content of `/` into `index.html`. As a fallback that would be the home page behind every address, so the build writes `200.html` too: the app without content. Name that file in the rule.

```text title="public/_redirects"
/*  /200.html  200
```

A host that can send nothing but `index.html` is fine as well. The page hides its content at any address that is not its own, until the app has put the right one there.

### A real 404 for a wrong address {#a-real-404}

With the rule above, `/taes/asam` gets the app, status 200 and your `notFound` page. A person sees the right thing. A search engine sees a page that is there, and may list it.

To say 404 as well, the server has to know the addresses. The routes without a parameter are files already, so list the ones with a parameter and let everything else fall through:

```text title="public/_redirects"
/teas/*  /index.html  200
```

```nginx
location /teas/ {
  try_files $uri /index.html;
}
location / {
  try_files $uri $uri/index.html =404;
}
error_page 404 /404.html;
```

As `404.html` use a copy of the app's page, made after the build with `cp dist/index.html dist/404.html`. The visitor still sees your `notFound` route, now with the right status. `/teas/nonsense` remains a 200, as only your data knows that there is no such tea.

### An API on the same domain {#an-api}

Put its rule before the fallback. Otherwise a misspelt `/api/tea` gets an HTML page with status 200, and the app reports that it cannot read JSON that starts with `<`.

```nginx
location /api/ {
  proxy_pass http://localhost:8080;
}
```

## Pitfalls {#pitfalls}

- **It must be a rewrite and not a redirect.** With a 301 or 302 to `/index.html` the address is lost, and the router shows the home page.
- **A missing script must not get the page.** After a deployment an open page may ask for a script that is gone. If the fallback answers, the browser reports a wrong MIME type in place of a 404. The rules on this page do that too, except in nginx when scripts have a [location of their own](/docs/recipes/caching-headers). The app shows its `error` route in both cases.
- **Hosts disagree about the slash.** Some send `/basket` on to `/basket/`, because the file is in a folder. The router takes both.
- **The fallback has the head of the home page.** A program that reads HTML and runs no script sees that title for every tea. [Link previews](/docs/recipes/link-preview-images) are read by such programs.
