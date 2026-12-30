---
title: Set a Content-Security-Policy
heading: Content-Security-Policy for a Thane app
description: A policy without unsafe-inline works for an ordinary build. Prerendered pages need one hash for their script and inline styles for their CSS.
group: Shipping
order: 1840
status: built-in
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "A nonce in the middleware of Next.js, or a static policy for a Vite app."
  vue: "The `nuxt-security` module, or a static policy for a Vite app."
  svelte: "`csp` in `svelte.config.js`, which adds hashes or nonces."
  solid: "A static policy for a Vite app, or the `nonce` option of SolidStart."
  angular: "`autoCsp`, or `ngCspNonce` for the inline styles of components."
related: [/docs/concepts/security-model, /docs/guide/prerendering, /docs/recipes/deploy-to-a-static-host, /docs/recipes/render-trusted-html]
---

A Content-Security-Policy tells the browser what a page may load and run. If somebody ever gets a `<script>` into your data and your page shows it, the policy is what stops it. For an app built with `thane build --prod` it can be strict:

```text
Content-Security-Policy: default-src 'self'; connect-src 'self' https://api.example.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

## How it works {#how-it-works}

**Scripts.** A production page refers to files of your own site and has no script in its HTML. The compiled app does not use `eval`, so `script-src` can stay at `'self'`, which it takes from `default-src`.

**Styles.** Components hand their styles to the browser as stylesheet objects, and not as `<style>` elements. A policy does not count those as inline. A style that is bound, such as `style="width: ${percent()}%"`, is set through the DOM and passes too.

**Requests.** `connect-src` is for `fetch`, `WebSocket` and `EventSource`. Name the hosts of your API there.

This policy was tried on an app with scoped styles, bound styles and lazy pages, in Chromium, Firefox and WebKit.

## Variations {#variations}

### Prerendered pages {#prerendered}

`--prerender` writes a short script and the stylesheets into each page, so that it can be shown from one file. Allow both:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-afJzGhWAfhS8tRgXtMZt5NasInRBgriYf61BF9dmYTs='; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'
```

The script is the same on every page and in every build of this version of Thane, so its hash does not change with your app. Compare it when you update Thane. The styles differ from page to page, which is why they need `'unsafe-inline'`. Inline styles can be misused far less than inline scripts, and most sites accept that.

### Where the header is set {#where}

On Netlify and Cloudflare Pages, a file in the `public` folder does it:

```text title="public/_headers"
/*
  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

In nginx it is a line in the `server` block. A `location` that has an `add_header` of its own does not inherit it, so repeat it there:

```nginx
add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
```

Without access to headers, put the policy in the page. `frame-ancestors` has no effect there, and `thane dev` needs more than this policy allows, so add it for the production build only:

```html title="index.html"
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'" />
```

### Workers, fonts and pictures from elsewhere {#more-sources}

| The app has | Add |
| --- | --- |
| A [worker made from a function](/docs/recipes/web-workers) | `worker-src 'self' blob:` |
| Pictures as `data:` addresses, or previews of chosen files | `img-src 'self' data: blob:` |
| A font from another site | `font-src` with its host, and `style-src` with the host of its stylesheet |

### Try it before it blocks {#report-only}

`Content-Security-Policy-Report-Only` with the same text blocks nothing and logs each violation in the console. Run your [end-to-end tests](/docs/recipes/end-to-end-tests) against a preview that sends it, and read what comes up.

## Pitfalls {#pitfalls}

- **A `style` attribute without a value to bind is inline.** `<p style="margin: 0">` stands in the template's markup. Firefox refuses it under `style-src 'self'`, and Chromium reports it. Move it to the component's styles, or allow attributes alone with `style-src-attr 'unsafe-inline'`.
- **`require-trusted-types-for 'script'` stops the app.** Templates are handed to `innerHTML` as text. If you must have the directive, define a policy named `default` in a script that runs before the app's.
- **`thane dev` does not follow the policy.** Its page has a script for hot updates and a socket. Test with a production build.
- **A policy does not replace care.** Text in a template is always text, but [HTML that you render yourself](/docs/recipes/render-trusted-html) has to be cleaned first.
