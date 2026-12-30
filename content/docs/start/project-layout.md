---
title: Project layout
description: What each file of a new Thane project is for, which names and places matter to the build, and a layout that holds as an app grows.
order: 50
checked: 2026-12-30
related: [/docs/start/installation, /docs/guide/shared-state, /docs/reference/configuration, /docs/recipes/static-assets]
---

`thane init my-app` writes these nine files:

```text
my-app/
  .gitignore              node_modules, dist and .thane
  AGENTS.md               the guide to Thane that a coding agent reads
  index.html              the page. The build adds the script to it
  package.json            four scripts, and thane as the only package
  tsconfig.json           extends thane/tsconfig.json
  src/
    main.ts               the entry: mounts the app
    app/
      components/
        App.ts            a component
        App.css           its styles
      stores/
        Counter.ts        the state it shows
```

You will delete the contents of `src/app/` on your first day. The shape is what you keep: a folder for each kind of file, the styles beside their component, and the state in a module of its own.

## What the build looks for {#what-the-build-looks-for}

Four places have a meaning that [the configuration](/docs/reference/configuration) can move, and two have a fixed one. The last two are there only when you need them.

| Path | What it is | Option |
| --- | --- | --- |
| `src/main.ts` | The entry. The app is what this file imports | `entry` |
| `index.html` | The page the script is added to | `html` |
| `public/` | Copied to the root of the site: `robots.txt`, `favicon.ico` | `publicDir` |
| `src/assets/` | Images and fonts, copied to `assets` in the output | `assetsDir` |
| `content/` | [Texts in Markdown](/docs/guide/markdown), each a page | |
| `src/build.ts` | [What else a build writes](/docs/guide/build-file): pages, texts and files made by code | |

A JSON file can lie anywhere in `src/`. Import it, as in `import teas from './teas.json'`, and it becomes part of the script, with its types. [Static files](/docs/recipes/static-assets#data-in-the-bundle) says when to load it instead.

The rest is up to you. Thane does not find components, stores or pages by the name of a file or its folder. A file is part of the app when something imports it, and `routes.ts` is a route table because `main.ts` hands it to `mount()`.

One name does matter, that of a component. Two components of an app cannot share one, even in two folders and even when neither is exported. The name gives the element its tag and the styles their scope, so the build stops at the second one with `THANE013`.

## What the build writes {#what-the-build-writes}

- **`dist/`** is the finished app. It is emptied at the start of each build, so keep nothing of your own there.
- **`.thane/`** holds generated types and what the development server needs. It is made again when it is missing.

Neither belongs in version control, and the `.gitignore` above leaves both out.

## Names {#names}

A file has the name of what it holds, written as its export is, and its folder says what kind of thing that is. `thane init` and `thane generate` write these names, and these docs keep to them. The build does not check them.

| File | Holds |
| --- | --- |
| `components/UserCard.ts` | `export const UserCard`, and any small components that only it uses |
| `components/UserCard.css` | The styles of that component, imported as a string |
| `stores/Basket.ts` | Signals and the functions that change them |
| `pages/Teas.ts` | The pages of a part of the site, made with `definePage()` |
| `routes.ts` | The route table |

The folder is `models/` for types, and `services/` for what is neither state nor markup, such as a function that saves to the device. `main.ts` and `routes.ts` exist once, and stand outside.

To make a component with its stylesheet:

```pm
exec thane generate component src/app/UserCard
```

Imports of your own files end in `.js`, as in `../stores/Counter.js`, although the file on disk is `Counter.ts`. That is how an ES module names what it will load. TypeScript and the build both resolve it to the `.ts` file.

## A layout that grows {#a-layout-that-grows}

A small app needs one folder for each kind of file. Once it has several pages, group files by the part of the app they belong to, and give each part folders of its own. Files that change together are then close together:

```text
src/
  main.ts
  app/
    routes.ts
    components/
      Dialog.ts
      Dialog.css
      Field.ts
      Shell.ts
      Shell.css
    services/
      Api.ts
    stores/
      Session.ts
    teas/
      components/
        TeaCard.ts
      pages/
        Teas.ts
      stores/
        Teas.ts
    basket/
      components/
        BasketLine.ts
      pages/
        Basket.ts
      stores/
        Basket.ts
public/
  favicon.svg
  robots.txt
```

- `teas/` and `basket/` are parts of the app: a page or two, the components only they use, and a store.
- What every part needs is at the top of `app/`: the shell, the session, the function that talks to the server, and components such as a dialog. Those know nothing of the app, and get everything as [props](/docs/guide/props).

A useful test is to delete a part. When `basket/` can go with a line in `routes.ts` and a link in the shell, the lines are drawn well. When six other folders import its store, that store belongs one level up.

Splitting the app into several downloads does not depend on folders either. A route that loads its page with `import()` gets [a file of its own](/docs/recipes/lazy-pages), wherever the page is.

## Several apps in one repository {#several-apps}

Each app has its own `index.html`, `tsconfig.json` and `package.json`, and you run `thane` in its folder. Code they share is an ordinary package of the workspace, or a folder that both import. [Publish a component library](/docs/recipes/publish-a-component-library) describes the package.
