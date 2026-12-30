---
title: Render on the server
heading: Server rendering and Thane
description: Thane does not render on a server. Prerendering covers pages that are the same for everyone, and a small server can fill in the head and the data.
group: Rendering modes
order: 1200
status: not-supported
since: 0.3.0
checked: 2026-12-30
keywords: [SSR, renderToString, hydration, server components, streaming, isomorphic]
comingFrom:
  react: "`renderToPipeableStream()` and `hydrateRoot()`, or a framework such as Next.js. Thane has no equivalent."
  vue: "`renderToString()` and `createSSRApp()`, or Nuxt. Thane has no equivalent."
  svelte: "`render()` from `svelte/server`, or SvelteKit. Thane has no equivalent."
  solid: "`renderToStream()` and `hydrate()`, or SolidStart. Thane has no equivalent."
  angular: "`provideServerRendering()` with `provideClientHydration()`. Thane has no equivalent."
related: [/docs/guide/rendering-modes, /docs/guide/prerendering, /docs/recipes/link-preview-images, /docs/concepts/known-limitations]
---

It cannot be done with Thane, and that is one of its [known limitations](/docs/concepts/known-limitations). No function turns a component into HTML on a server, nothing streams, and nothing is hydrated. A component sets up real elements, and needs a browser to do it.

Some sites need a complete page in the HTML for each request: search results, or a feed. Choose a framework with a server part for those. For the reasons people usually have in mind, one of the following may be enough.

| What you want | What gets close |
| --- | --- |
| Something to see before the script has run | [Prerendering](/docs/guide/prerendering), for every page that is known at the build |
| Search engines should find the page | The same. Those that run scripts read the other pages too |
| The right title and picture in a shared link | A server that fills in the head, as shown here |
| No second request for the data | The same server, which puts the data in the page |
| Live parts in HTML that a server makes | [`mount()` in an existing page](/docs/recipes/embed-in-a-page) |

## How it works {#how-it-works}

### Prerender what is the same for everyone {#prerender}

```pm
exec thane build --prod --prerender
```

The build opens each page in a browser on your machine and writes what it shows. `/` and `/about` then arrive with their content. `/teas/:id` does when [the build file](/docs/guide/build-file#pages) lists the teas. For any other address there is `200.html`, the app without content.

### Fill in the head for the rest {#fill-in-the-head}

A program that fetches a link for a chat runs no script. For `/teas/assam` it reads whatever file the server sends, and that has the title of the home page. So let the server put the right one in. The tags are there already, and only their values have to change.

This is a whole server for Bun, with its built-in [`HTMLRewriter`](https://bun.com/docs/runtime/html-rewriter). Cloudflare Workers have the same class.

```js title="server.js" unchecked="a server for Bun, which is not part of the app"
import { findTea } from './server/Teas.js';

const page = await Bun.file('dist/200.html').text();
const html = { 'content-type': 'text/html; charset=utf-8' };

const teaPage = async ({ params }) => {
  const tea = await findTea(params.id);
  if (!tea) return new Response(page, { status: 404, headers: html }); // the app shows its notFound page

  const title = `${tea.name} | Harbour Teas`;
  const address = `https://teas.example/teas/${tea.id}`;
  const data = JSON.stringify(tea).replaceAll('<', '\\u003c');
  const set = (attribute, value) => ({ element: (tag) => void tag.setAttribute(attribute, value) });

  return new HTMLRewriter()
    .on('title', { element: (tag) => void tag.setInnerContent(title) })
    .on('meta[property="og:title"], meta[name="twitter:title"]', set('content', title))
    .on('meta[name$="description"], meta[property="og:description"]', set('content', tea.summary))
    .on('meta[property="og:url"]', set('content', address))
    .on('link[rel="canonical"]', set('href', address))
    .on('body', {
      element: (tag) => {
        tag.append(`<script type="application/json" id="tea-data">${data}</script>`, { html: true });
      },
    })
    .transform(new Response(page, { headers: html }));
};

Bun.serve({
  port: 3000,
  routes: {
    '/teas/:id': teaPage,
    '/api/teas/:id': async ({ params }) => {
      const tea = await findTea(params.id);
      return tea ? Response.json(tea) : new Response(null, { status: 404 });
    },
  },
  // The files of the build, and the app at every other address
  async fetch(request) {
    const { pathname } = new URL(request.url);
    for (const path of [pathname, `${pathname}/index.html`]) {
      const file = Bun.file(`dist${path}`);
      if (await file.exists()) return new Response(file);
    }
    if (pathname.includes('.')) return new Response(null, { status: 404 });
    return new Response(page, { headers: html });
  },
});
```

`findTea` stands for your database. `HTMLRewriter` escapes what it writes into attributes and into the title. The data goes in as it is, so every `<` in it is written as `\u003c`: a summary with `</script>` in it would otherwise end the script early.

### Read the data that came along {#read-the-data}

The server had the tea in its hands, so the page need not ask for it again. It lies in a `<script type="application/json">`, which the browser does not run:

<Example id="server-rendering" codeOnly />

`loadTea` gives it to the first page and forgets it. Go to another tea and come back, and it is asked for like any other. From there on the app is an ordinary Thane app, and `setMeta()` keeps the head right as people move about.

## Variations {#variations}

### Addresses that are known at the build {#known-addresses}

Twenty films need no server, and neither do two thousand. Name them in `src/build.ts`, `pages: { '/films/:id': films.map(({ id }) => ({ id })) }`, and the build makes a file for each. [The build file](/docs/guide/build-file) says more.

### Text for readers without scripts {#text-without-scripts}

The server can also append the text of the page to `<body>`, as plain HTML in an element with an `id`. `mount(App, { routes })` adds to what is there, so remove that element in `main.ts` right before it. You then write such a page twice, once for the server and once for the app. For more than one or two kinds of page, that is the point where a framework with a server part is less work.

## Pitfalls {#pitfalls}

- **Reading the file once.** The server holds `200.html` in memory. After a deploy it names scripts that are gone, so restart the server with each release.
- **An answer for every address.** Unknown teas get a 404 here, with the app, which shows its `notFound` page. A missing script gets a 404 without a page. If it got the HTML instead, the browser would report a wrong type of file, and nobody would guess why.
- **Calling this server rendering.** The body is empty until the script has run. For a visitor on a slow phone nothing has become faster. Only programs that read the head notice the difference.
