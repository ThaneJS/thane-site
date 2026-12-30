---
title: Building
heading: Build an app for production
description: The four commands of a project, what a production build puts into dist, how it differs from development, its options, and values set at build time.
group: Quality and shipping
order: 270
status: built-in
since: 0.2.0
checked: 2026-12-30
errors: [THANE203]
keywords: [bundler, vite, webpack, deploy, minify, dist, environment variables, thane.config.json]
comingFrom:
  react: "`vite build`, with `thane.config.json` in place of `vite.config.ts`. There are no plugins."
  vue: "`vite build`, with `thane.config.json` in place of `vite.config.ts`. There are no plugins."
  svelte: "`vite build`. An adapter is not needed, as the result is files for any static host."
  solid: "`vite build`, with `thane.config.json` in place of `vite.config.ts`. There are no plugins."
  angular: "`ng build`, with `thane.config.json` in place of `angular.json`."
do:
  - "Publish what `thane build --prod` writes, the whole folder."
  - "Look at the result with `thane serve --prod` before you publish it."
  - "Name the version of Bun as `engines.bun` in `package.json`."
  - "Put files that need a fixed address into `public`, such as `robots.txt`."
dont:
  - "Publish the output of `thane dev` or of a build without `--prod`."
  - "Put a secret into a `THANE_` variable: every visitor can read it."
  - "Take the environment apart, `const { THANE_API_URL } = import.meta.env`."
  - "Use the newest Bun because it is there. A Thane builds with one version."
related: [/docs/reference/cli, /docs/reference/configuration, /docs/recipes/deploy-to-a-static-host, /docs/recipes/environment-variables, /docs/recipes/run-checks-in-ci]
---

What you write is TypeScript with templates in it, and what a browser wants is a few small scripts and a page that loads them. The `thane` command makes the one from the other. A new project has nothing to configure for that.

## Four commands {#commands}

| Command | What it is for |
| --- | --- |
| `thane dev` | Work: serves the app on port 4200 and puts each change into the open page |
| `thane check` | Ask: reports every error that a build would, and writes nothing |
| `thane build --prod` | Publish: writes the finished site into `dist` |
| `thane serve --prod` | Look: does the same, and serves it on your machine |

A project made by `thane init` has scripts for them:

```pm
run build
```

An error of any kind stops a build. The types count too, so a site that was built has passed the check:

<Example id="building-type-error" />

## What is in dist {#dist}

For a site with two routes, one of them loaded when it is needed, a production build writes this:

```text
dist/
  index.html
  tickets/index.html
  main-dygdfj4s.js
  main-sgqfh7px.js
  Home-kyk00vpd.js
```

There is one HTML file for each route without parameters, with [its own title and description](/docs/guide/head-and-seo). More pages, and files that code makes, come from [the build file](/docs/guide/build-file) and from [Markdown texts](/docs/guide/markdown). The scripts are the entry, one file for each page that is loaded on demand, and one for what they share. Beside them stand the contents of `public` and of `src/assets`.

The letters in a script's name are made from its content. When a file changes, so does its name, and a file with the same name is the same file. A host can therefore let browsers keep the scripts for a year. The HTML files keep their names, and should be asked for each time. [Caching headers](/docs/recipes/caching-headers) has the settings.

All of it is files. There is no server to run, and any host for static sites will do.

## What production changes {#production}

| | `thane dev` | `thane build --prod` |
| --- | --- | --- |
| Code | Readable, with source maps | Minified, without them |
| `console.log()` and `debugger` | Stay | Are taken out |
| Component names on the page | `product-card` | Short, such as `a-b` |
| Checks while it runs, such as two rows with one key | Reported | Left out |

The second line surprises people. An app that logs on purpose, for error reports, keeps its calls with `--no-drop-console`.

## Options {#options}

Options can be given on the command line, or written into a file so that nobody has to remember them:

```json title="thane.config.json"
{
  "commands": {
    "build": { "prod": true, "gzip": true, "prerender": true },
    "dev": { "port": 3000, "open": true }
  }
}
```

| Option | What it does |
| --- | --- |
| `--prerender` | Writes [the content of each page](/docs/guide/prerendering) into its file |
| `--gzip` | Writes a compressed copy beside each file, as `.gz` and `.br`, for a host that sends those |
| `--sourcemap` | Keeps the source maps, for reading errors from production |
| `--analyze` | Writes down [what is in each file](/docs/recipes/analyse-the-bundle) |

[Configuration](/docs/reference/configuration) lists them all. The command line goes before the file.

## Values from outside {#environment}

The address of a server differs between your machine and production. A variable whose name starts with `THANE_` is written into the code when it is built:

<Example id="building" />

Neither variable was set for this page, so you see what follows the `??`. The type is `string | undefined`, which keeps you from forgetting that case.

```sh
THANE_API_URL=https://api.example.com thane build --prod
```

It is a replacement in the text and not a lookup while the app runs. Two consequences: write the whole name each time, and build again to change the value. [Environment variables](/docs/recipes/environment-variables) shows how to keep them in files.

## One Bun for each Thane {#bun}

Bun does the bundling, and another version of it may write another app. Each release of Thane is therefore tested with one version, and stops with a message on any other. `thane --version` says which it wants.

Name it as `engines.bun` in `package.json`, as `thane init` does. Several hosts read it from there. On a machine that has Node alone, install Bun as a package of the project:

```pm
add-dev bun@1.5.0
```

## Common mistakes {#common-mistakes}

**Opening `dist/index.html` from the disk.** Browsers do not load modules from a `file:` address, and the addresses in it start at the root of a host. Use `thane serve --prod`.

**A page that works until it is reloaded.** The router answers `/teas/assam` in the browser. After a reload the host is asked, and it has no such file. Tell it to send [the fallback page](/docs/recipes/fallback-pages).

**A file that the type check does not read.** A source outside the folders of `tsconfig.json` is refused with `THANE203`, since the build follows signals by their types.

## Limits {#limits}

- **There are no plugins.** The build knows TypeScript, CSS and JSON. Anything else is made by another tool beforehand.
- **Nothing is rewritten for older browsers.** The build keeps the JavaScript that you write, and has no option for a target. [Browser support](/docs/reference/browser-support) has the versions that Thane needs.
- **`--base` is for the scripts.** An app with routes expects to be at the root of its host. See [Base path](/docs/recipes/base-path).
- **One entry for each command.** Two apps in one project are two builds, with `--entry` and `--out`.
