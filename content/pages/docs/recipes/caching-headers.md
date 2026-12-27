---
title: Set the caching headers
heading: Caching headers for a Thane app
description: Keep scripts for a year and ask about everything else each time. Which files may be cached, the headers for four servers, and what a deployment does.
group: Shipping
order: 1830
status: built-in
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "The files in `assets/` of a Vite build, or `_next/static`, are the ones to keep for good."
  vue: "The files in `assets/` of a Vite build, or `_nuxt/`, are the ones to keep for good."
  svelte: "The files in `_app/immutable`."
  solid: "The files in `assets/` of a Vite build."
  angular: "The files that `outputHashing` gives a hash in their name."
related: [/docs/recipes/deploy-to-a-static-host, /docs/recipes/offline-use, /docs/guide/performance, /docs/reference/cli]
---

A second visit should not download the app again, and a new version should be there at once. Both are possible, because a script in `dist` changes its name when it changes its content.

| File | Header |
| --- | --- |
| `main-pch9j8mi.js` and every other script of the build | `Cache-Control: public, max-age=31536000, immutable` |
| Pages, pictures, fonts, stylesheets, everything else | `Cache-Control: no-cache` |

`no-cache` does not mean that nothing is kept. The browser keeps the file and asks each time whether it is still the same, and a host answers "304 Not Modified" without sending it.

## How it works {#how-it-works}

The eight characters at the end of a script's name are worked out from what is in it. A changed page of the app gets a new name, and so does the entry that refers to it. The other scripts keep theirs and stay in the visitor's cache.

`index.html` has a fixed name and refers to the current scripts. So it is the file that has to be asked for each time, and with it the visitor gets the new version.

`thane serve --prod` sends these two headers. That makes it a way to see them at work, in the network panel of the developer tools.

## Servers {#variations}

### nginx {#nginx}

```nginx
location ~ "-\w{8}\.js$" {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
location / {
  add_header Cache-Control "no-cache";
  try_files $uri $uri/index.html /index.html;
}
```

The quotes around the pattern are needed, since it has a brace in it. A script that is not there gets a 404 and not the fallback, which is right.

### Netlify and Cloudflare Pages {#netlify-and-cloudflare}

Both read a file `_headers` from the root of the output, and both ask browsers to check every file unless told otherwise. One rule is enough:

```text file=public/_headers
/*.js
  Cache-Control: public, max-age=31536000, immutable
```

([Netlify](https://docs.netlify.com/manage/routing/headers/) and [Cloudflare](https://developers.cloudflare.com/pages/configuration/headers/), read on 26 December 2026)

### Compressed files {#compressed-files}

With `--gzip` the build writes a `.gz` and a `.br` file beside each text file. A host that compresses by itself has no use for them. For nginx, `gzip_static on;` sends the `.gz` files as they are.

### Pictures and fonts for good {#pictures-and-fonts}

The build copies these without a hash. When a font never changes, put a version in its name yourself, `archivo-v2.woff2`, and give its folder the long header. A new version then has a new name, which is the same idea by hand.

## Pitfalls {#pitfalls}

- **Never cache a page for long.** An `index.html` with `max-age=86400` shows yesterday's app for a day, and refers to scripts that your deployment may have deleted.
- **A script of yours in `public` has no hash.** The rule `/*.js` covers it as well, and a changed `/workers/primes.worker.js` would not arrive for a year. Put a version in its name.
- **`--no-hash-file-names` takes the reason away.** It is meant for a script that [another page embeds](/docs/recipes/embed-in-a-page) by its address. Send that script with `no-cache`.
- **An open page can outlive its files.** Someone who left a tab open asks for a page of the app whose script is gone, and gets the `error` route. Keep the scripts of the last deployment for a while if the host allows it, or offer a reload there.
