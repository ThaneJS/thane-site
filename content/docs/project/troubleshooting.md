---
title: Troubleshooting
description: What you see, why it happens and what to do, from the first install to a page that a host answers with a 404.
order: 60
checked: 2026-12-27
keywords: [error, not updating, blank page, 404 on reload, port in use, wrong Bun version, does not work, fix]
related:
  - /errors
  - /docs/recipes/debugging
  - /docs/concepts/known-limitations
  - /community
---

Run `thane check` before you read on. Many of the symptoms below have an error that names the line, and a page with a code explains more than this one can: see [error codes](/errors). The headings here are what you see.

## Installing and starting {#starting}

### "Thane 0.6.0 builds with Bun 1.5.0, and this is Bun 1.4.2." {#wrong-bun}

Each version of Thane builds with one version of Bun, and yours is another. The message goes on with the command that installs the right one. In a workflow, take the version from `engines.bun` in `package.json`.

### "env: 'bun': No such file or directory" {#no-bun}

The machine has Node and npm, and `thane` needs Bun. Add it as a package of the project, and scripts find it there:

```pm
add-dev bun@1.5.0
```

### "Cannot find module 'thane'" and "File 'thane/tsconfig.json' not found." {#not-installed}

The packages are not installed. This comes up in a fresh clone and in a workflow that runs the check first. Install, then check.

### "Port 4200 is already in use." {#port-in-use}

Another server has the port, often an earlier `thane dev` in a forgotten terminal. Stop it, or start on another one with `thane dev --port 4300`. In a terminal the command asks which to use. A script gets this message and exit status 1.

### A phone on the same network cannot open the page {#other-device}

`thane dev` listens on `localhost` alone. Start it with `thane dev --host`, and open the address of your computer. If the answer is a `403`, you have opened it by a name the server does not know: give that name to `--host`.

## Checking and building {#checking}

### The editor shows nothing, and the check has errors {#editor-and-check}

An editor checks TypeScript. It does not know what a `${…}` may hold in a template, and it runs none of Thane's rules. The check is right. [Editor setup](/docs/start/editor-setup) shows how to have its errors in the editor.

### `navigate()` accepts paths that do not exist {#untyped-routes}

The types of your routes are generated, and nothing has generated them yet. Run `thane types` once. After that `thane dev`, `check` and `build` keep them up to date. In an editor that still does not see them, restart its TypeScript server.

### A mistake in a file is not reported {#not-reported}

The type check reads what `tsconfig.json` includes. The rules read what the entry file imports, directly or through others. A component that no page uses yet is therefore checked for types alone. A second entry needs a run of its own: `thane check --entry ./src/admin.ts`.

## The page does not follow the state {#not-updating}

### A text stays as it was {#stale-text}

Either the value was read once in the setup, or it was changed in place. The build refuses both in your own files. This is the second kind:

<Example id="troubleshooting-in-place-change" />

If the check passes and the text still stays, look for what the build cannot follow. That may be a value that a package changes, or a plain `let` in a module. State that a page shows has to be in a signal.

### The page shows an error message where data should be {#error-as-data}

`fetch()` succeeds on a 404 and on a 500: it fails only when there is no answer. Look at the status and throw, and the `failed` template shows:

```ts unchecked="two lines from the function of an async computed"
const response = await fetch(`/api/teas/${id()}`, { signal });
if (!response.ok) throw new Error(`The server said ${response.status}`);
```

### A field in a list loses what was typed {#list-loses-input}

The list has no `key`, so a row belongs to its position and not to its item. Add one: `{ key: 'id' }`. If it has a key and the row is a child component, the item object was replaced, and the component was mounted again. Keep what is being typed in the component that has the list, or in a store.

### A request is cancelled in the network panel {#cancelled-request}

This is how it should be. An async computed starts again when a signal it read changes, and aborts the run before it, so that a slow old answer cannot replace a new one. To send fewer requests while someone types, [wait until the typing stops](/docs/recipes/debounce-an-input).

## The page looks wrong {#looks-wrong}

### Two buttons touch each other {#no-space}

A line break between two tags is the layout of your file, and leaves no space on the page. Put both on one line with a space, or give them a margin or a `gap`.

### A component ignores its width or its margin {#inline-host}

Its element is inline, as every unknown element is. Give it a display: `:host { display: block; }`.

### A component looks different inside another one {#leaking-styles}

There are no shadow roots, so a parent's rule for `p` or `button` reaches the components inside it. Write such rules with a class, or with a child selector such as `.toolbar > button`. More: [styling](/docs/guide/styling).

## After you publish {#after-publishing}

### A page works by clicking and gives a 404 on reload {#404-on-reload}

The host looks for a file at that address, and there is none. Tell it to answer with `index.html`, or with `200.html` for a prerendered site. The setting for each host is under [fallback pages](/docs/recipes/fallback-pages).

### The page is blank, and its scripts give a 404 {#blank-page}

The app lives in a folder such as `/shop/`, and was built for the root. Build with `--base /shop/`: see [base paths](/docs/recipes/base-path).

### A link to a file or an API opens the not-found page {#link-caught}

A click on a plain link to your own site stays in the app. Mark a link that the server answers with `rel="external"`, and the browser follows it as usual.

### Visitors get the old version {#old-version}

The scripts have new names after each change, and `index.html` names them. If the host lets browsers keep `index.html`, they keep the old scripts too. Send it with `Cache-Control: no-cache`: see [caching headers](/docs/recipes/caching-headers).

### An environment variable is `undefined` {#missing-variable}

Only variables that start with `THANE_` are built in, and they are read while the app is built. Setting one on the host afterwards changes nothing. See [environment variables](/docs/recipes/environment-variables).

### `console.log()` prints nothing {#no-console}

A production build removes `console` calls. Build with `--no-drop-console` when you need them.

### A prerendered page shows its loading state {#prerendered-loading}

A build asks no server for data, so a page is written as it looks while it waits. Content that has to be in the file must be in the project, for example as a JSON file among the assets. More: [prerendering](/docs/guide/prerendering).
