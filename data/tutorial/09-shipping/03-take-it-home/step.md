---
title: Take it home
description: Let the shop load real data, and run, check and build it on your own machine.
learned: "`thane dev` while you work, `thane check` before you share, `thane build --prod` for `dist/`, which any host for files can serve."
open: services/Api.ts
---

One thing still ties the shop to this page: its teas come out of a file in the code. Let the build say where they are.
A name that starts with `THANE_` is filled in as the shop is built:

```ts unchecked="a part of the answer"
const address = import.meta.env.THANE_TEAS_URL;
```

When there is an address, `fetchTeas()` asks it with `fetch(address, { signal })`, and throws when the answer is not `ok`.
When there is none, it does what it did. Here that is so, and nothing looks different.

Now to your own machine. Thane runs on Bun, and [the installation page](/docs/start/installation) says which one. This
makes a project and starts it, at `http://localhost:4200`:

```pm
dlx thane init kettle-lane
cd kettle-lane
install
run dev
```

Put the files from beside this text in place of what is in its `src`. The page updates while you work. Before you share
the shop, check it and build it:

```pm
run check
run build
```

The build writes `dist/`, and that folder is the whole shop. Put it on any host for static files. Tell the host to answer
with `index.html` when a path is no file, or a reload of `/teas/assam` finds nothing.

For real data, copy `teas.json` into a folder `public/` beside `src`. Then give its address in a file `.env` beside
`package.json`, and build again:

```text title=".env"
THANE_TEAS_URL=/teas.json
```

What is in that name can be read by every visitor, so an address may go there and a password may not. The plain look of
the buttons came with this page. At home, `theme.css` is where the shop's own begins.

From here, [deploy to a static host](/docs/recipes/deploy-to-a-static-host) has the hosts one by one, and
[the advanced store](/examples/advanced-store) is this shop, some months later.
