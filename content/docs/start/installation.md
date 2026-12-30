---
title: Installation
description: Five ways to start with Thane. A new project, a folder you have, npm alone, a page that exists, or a coding agent.
order: 30
checked: 2026-12-27
related: [/docs/start/quick-start, /docs/start/project-layout, /docs/reference/cli, /docs/recipes/embed-in-a-page]
---

| You have | Start here |
| --- | --- |
| Nothing yet | [A new project](#a-new-project) |
| A folder with a `package.json` | [An existing folder](#an-existing-folder) |
| Node and npm, and no Bun | [With npm alone](#npm-alone) |
| A site that needs one interactive part | [An existing page](#an-existing-page) |
| A coding agent that will do it | [With a coding agent](#a-coding-agent) |

They end in the same place: a project with `thane` in it, and four scripts.

## Requirements {#requirements}

**Bun 1.5.0, exactly.** Every `thane` command runs on [Bun](https://bun.sh), and Bun also bundles, splits and minifies what Thane's compiler writes. Another version of Bun could therefore make another app from the same source. Each Thane is released for the one version that its tests ran on, and `thane --version` prints both:

```text
thane v0.6.0 (for Bun 1.5.0)
```

`thane check`, `build`, `dev` and `serve` stop on any other version, older or newer, and say which one to install.

**Node is not needed,** and it is fine to have. Your package manager can be Bun, npm, pnpm or Yarn.

**A browser from the end of 2023 or later** for the app you build: Chrome and Edge 120, Firefox 117, Safari 17.2. [Browser support](/docs/reference/browser-support) says why.

## A new project {#a-new-project}

```pm
dlx thane init my-app
cd my-app
install
run dev
```

Without a name, `thane init` writes into the folder you are in. It never writes over anything. When one of its files exists already, it names the file, stops, and writes none of them.

## An existing folder {#an-existing-folder}

Add the package:

```pm
add thane
```

Then write the four files that a project consists of. `package.json` gets the scripts, and has to say that the project is made of modules:

```json title="package.json"
{
  "type": "module",
  "scripts": {
    "dev": "thane dev",
    "build": "thane build --prod",
    "serve": "thane serve --prod",
    "check": "thane check"
  }
}
```

`tsconfig.json` extends the options that come with Thane. They are strict, and cover `src` and the types that Thane generates. Options of your own go beside `extends`:

```json title="tsconfig.json"
{
  "extends": "thane/tsconfig.json"
}
```

`index.html` is the page. You do not write a `<script>` for the app, because the build adds it:

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My app</title>
  </head>
  <body></body>
</html>
```

And `src/main.ts` is the entry, which mounts the first component:

<Example id="installation-entry" codeOnly />

Add `dist` and `.thane` to your `.gitignore`: Thane writes both. When the entry or the page has to be somewhere else, `entry` and `html` in [`thane.config.json`](/docs/reference/configuration) say where.

## With npm alone {#npm-alone}

Bun is also a package on npm. In a project that has it as a dependency, npm's scripts find it, so nothing has to be installed on the machine:

```sh
npm init -y
npm install --save-dev thane bun@1.5.0
```

Then write the scripts, `tsconfig.json`, `index.html` and `src/main.ts` as for [an existing folder](#an-existing-folder). Check that `"type"` in `package.json` is `"module"`. From there npm runs everything:

```sh
npm run dev
npm run check
npm run build
```

This is also the way for a build server that offers Node and nothing else. When Bun is missing there, a script that runs `thane` ends with `env: 'bun': No such file or directory`.

## An existing page {#an-existing-page}

A component does not need a page of its own. `mount()` takes the element to go into as its `target`, and adds the component after whatever that element holds already.

<Example id="installation-in-a-page" codeOnly />

Build it with a file name that stays the same, so that the page can name it:

```pm
exec thane build --prod --no-hash-file-names
```

`dist/main.js` is the whole app. Copy it to where the site keeps its scripts, and load it as a module:

```html title="about.html"
<div id="newsletter" data-shop="The Tea Shop"></div>
<script type="module" src="/scripts/main.js"></script>
```

The rest of the page can stay what it is, whether that is hand-written HTML, a CMS or another framework. [Embed Thane in a page](/docs/recipes/embed-in-a-page) covers several components on one page, taking them away again and caching. For moving a whole site piece by piece, read [Into an existing page](/docs/migrate/into-an-existing-page).

## With a coding agent {#a-coding-agent}

Thane is new, so a model knows little of it from its training. What it needs fits in one file, `AGENTS.md`. The file has every form that the compiler accepts, how to run and build an app, and the common errors with their fixes. A project made by `thane init` has it at its root, where agents look first.

In an empty folder, give the agent a prompt such as this one:

<CopyPrompt title="Start an app with an agent" what="a reading list" details="Books have a title, an author and a state: to read, reading or finished. The list is kept in localStorage." />

In a project that has Thane already, `node_modules/thane/AGENTS.md` is the guide of the version you installed. [Set up an agent](/docs/agents/set-up-an-agent) has the details for longer work.

## What gets installed {#what-gets-installed}

- **`thane`**, with its compiler, its command and its types.
- **`typescript`**, its one dependency. The check runs it, at the version Thane was tested with.

There is no bundler to install, as Bun has one. There is also no plugin and no configuration file until you want to change a default. What the browser downloads is another matter: a built app holds your code and the parts of Thane that it uses.

## Check that it works {#check-that-it-works}

```pm
exec thane --version
run check
```

The first line names the version of Thane and the Bun it wants. The second ends with `Check passed.` If either says something else, [Troubleshooting](/docs/project/troubleshooting) has the usual causes.
