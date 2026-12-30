---
title: Deploy to a static host
heading: Deploy a Thane app to a static host
description: What to build, which folder to publish, and the one setting that every host needs. With files for Netlify, Cloudflare, Vercel, GitHub Pages and nginx.
group: Shipping
order: 1800
status: built-in
since: 0.3.0
checked: 2026-12-30
comingFrom:
  react: "`vite build` and the `dist` folder, or `output: 'export'` in Next.js."
  vue: "`vite build` and the `dist` folder, or `nuxt generate`."
  svelte: "`adapter-static` of SvelteKit, with its `fallback` option."
  solid: "`vite build` and the `dist` folder."
  angular: "`ng build` and the `dist/<name>/browser` folder."
related: [/docs/recipes/fallback-pages, /docs/recipes/caching-headers, /docs/recipes/base-path, /docs/recipes/content-security-policy, /docs/guide/building]
---

A finished app is a folder of files. Any host that serves files can serve it, and there is no server of Thane's to run.

```pm
run build
```

In a project from `thane init` that is `thane build --prod`, and the folder is `dist`:

```text
dist/index.html
dist/basket/index.html
dist/main-pch9j8mi.js
dist/Shop-j1hyv1kf.js
dist/assets/teas/assam.webp
dist/robots.txt
```

## How it works {#how-it-works}

Three things are the same on every host.

1. **The command is `bun run build` and the folder `dist`.** Some hosts have only Node and npm. Add Bun to the project with `npm install --save-dev bun@1.5.0`, and `npm run build` works there too.
2. **An address without a file gets `index.html`, with status 200.** `/basket` has a page of its own in the folder. `/teas/assam` has none, unless [`src/build.ts`](/docs/guide/build-file#pages) says which teas there are. The host sends the app, and the app shows the tea. [Fallback pages](/docs/recipes/fallback-pages) says what goes wrong without this setting.
3. **Scripts may be cached for good, and the rest not.** A script's name changes with its content. [Caching headers](/docs/recipes/caching-headers) has the rules.

## Hosts {#variations}

### Netlify {#netlify}

```text title="netlify.toml"
[build]
  command = "bun run build"
  publish = "dist"
```

```text title="public/_redirects"
/*  /index.html  200
```

What is in `public` is copied to the root of the output, where Netlify looks for this file. A file that exists is sent before the rule is read. ([Netlify's page on rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/), read on 26 December 2026)

### Cloudflare {#cloudflare}

With Workers static assets, three lines of the configuration are about the app:

```text title="wrangler.toml"
name = "tea-shop"
compatibility_date = "2026-12-01"

[assets]
directory = "./dist/"
not_found_handling = "single-page-application"
html_handling = "drop-trailing-slash"
```

The last one serves `basket/index.html` at `/basket`. Without it every visitor is sent on to `/basket/` first. ([Cloudflare's page on HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/), read on 30 December 2026)

On Pages there is nothing to set. It sends the root page for an address without a file, as long as the output has no `404.html`. ([Workers](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) and [Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/), read on 26 December 2026)

### Vercel {#vercel}

```json title="vercel.json"
{
  "buildCommand": "bun run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Files come before rewrites here too. ([Vercel's page on `vercel.json`](https://vercel.com/docs/project-configuration/vercel-json), read on 26 December 2026)

### GitHub Pages {#github-pages}

GitHub Pages has no fallback, but it sends `404.html` where it finds nothing. A copy of `index.html` under that name does the job. The status is then 404, which browsers ignore and search engines do not, so pages with a parameter will not be found there.

```yaml title=".github/workflows/pages.yml"
name: Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v6
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version-file: package.json
      - run: bun install --frozen-lockfile
      - run: bun run build
      - run: cp dist/index.html dist/404.html
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v4
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

A project's site is at `https://<name>.github.io/<repository>/`, below a folder. Read [Deploy under a folder](/docs/recipes/base-path) before you publish there. With a domain of your own the app is at the root, and nothing changes.

### Your own server {#your-own-server}

For nginx, the rule is one line:

```nginx
server {
  listen 80;
  root /var/www/tea-shop/dist;

  location / {
    try_files $uri $uri/index.html /index.html;
  }
}
```

A small server in front of an API can serve the files itself. This one answers with a real 404 when a file is missing, and with the app when a page is opened:

```js title="server.js" unchecked="a server, which Bun runs and the app's build never sees"
const files = new Set([...new Bun.Glob('**/*').scanSync('dist')].map((file) => `/${file.replaceAll('\\', '/')}`));
const send = (file, cache = 'no-cache', status = 200) =>
  new Response(Bun.file(`dist${file}`), { status, headers: { 'Cache-Control': cache } });

Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) return Response.json({ error: 'Your API is here' }, { status: 501 });
    if (/-\w{8}\.js$/.test(pathname) && files.has(pathname)) return send(pathname, 'max-age=31536000, immutable');
    // Each route has its page: /basket/index.html
    const page = `${pathname.replace(/\/$/, '')}/index.html`;
    for (const file of [pathname, page]) if (files.has(file)) return send(file);
    // A page is opened, or a file is missing
    return send('/index.html', 'no-cache', request.headers.get('Accept')?.includes('text/html') ? 200 : 404);
  },
});
```

## Pitfalls {#pitfalls}

- **It works until somebody reloads.** Clicks inside the app never ask the host for a page. Open `/teas/assam` directly after the first deployment, as that is where a missing fallback shows.
- **`thane serve --prod` is for looking at the build.** It builds first and watches the sources, which a public server has no use for.
- **Pages opened before a deployment may ask for scripts that are gone.** The `error` route of the app is shown then. A link on it that reloads the page brings the visitor to the new version.
- **Build with the checks on.** `--no-strict-type-check` gets a broken build out of the door, and a type error in Thane is often a page that will not update.
