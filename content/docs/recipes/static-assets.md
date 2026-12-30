---
title: Add images and other static files
heading: Add static files to a Thane app
description: Two folders are copied into the build as they are. What goes in src/assets, what goes in public, how a template names a file, and how to import JSON.
group: Tooling
order: 1710
status: built-in
since: 0.3.0
checked: 2026-12-30
comingFrom:
  react: "`import logo from './logo.svg'`, or the `public` folder of Vite and Next.js."
  vue: "`src=\"@/assets/logo.svg\"` in a template, or the `public` folder of Vite."
  svelte: "The `static` folder, or an `import` of the file with `$lib/assets`."
  solid: "An `import` of the file, or the `public` folder of Vite."
  angular: "The `assets` option in `angular.json`, or the `public` folder."
related: [/docs/recipes/images-and-fonts, /docs/recipes/caching-headers, /docs/start/project-layout, /docs/reference/configuration]
---

Pictures, PDFs, `robots.txt`: files that the app needs and the compiler has no business with. Put them in one of two folders, and use the address where they end up.

| Folder in the project | Address on the site | For |
| --- | --- | --- |
| `src/assets/teas/assam.webp` | `/assets/teas/assam.webp` | What the app itself shows |
| `public/robots.txt` | `/robots.txt` | What has to be at a fixed place at the root |

<Example id="static-assets" codeOnly />

## How it works {#how-it-works}

Every build copies both folders, with their subfolders, and changes nothing in them. `src/assets` arrives as `assets` in the output, and the contents of `public` at its root. During `thane dev`, a saved picture is copied again and the page reloads.

In a template a file is an address like any other. It starts with `/`, so it means the same on every page of the app. A part of it can come from a prop, as the picture of the card does, because the build does not have to find the file.

In CSS it is the same address in `url()`, whether the styles are in a `.css` file or in a `css` template.

## Variations {#variations}

### Data in the bundle {#data-in-the-bundle}

A JSON file is the exception that can be imported. It becomes part of the script and has its types:

```ts title="src/app/stores/Teas.ts" unchecked="it imports a JSON file, which an example here cannot have"
import teas from './teas.json';

export const cheapest = Math.min(...teas.map((tea) => tea.pence));
```

Leave a long list in `src/assets` and load it with `fetch('/assets/teas.json')`. The first page is then not kept waiting for it.

### A small drawing {#a-small-drawing}

An icon can be a component with the `<svg>` in its template. It then takes the colour of the text around it, which a file in an `<img>` cannot. [Images and fonts](/docs/recipes/images-and-fonts) shows one.

### Other folders {#other-folders}

`"assetsDir"` and `"publicDir"` in `thane.config.json` name them:

```json title="thane.config.json"
{
  "assetsDir": "./static",
  "publicDir": "./root-files"
}
```

## Pitfalls {#pitfalls}

- **`import logo from './logo.svg'` does not work.** There is no loader for pictures: the check reports `TS2307`, and the build adds `No loader is configured for ".svg" files`. Move the file to `src/assets` and write its address.
- **A misspelt address is not an error.** Nothing checks that `/assets/teas/asam.webp` is there. The browser reports a `404` in the console.
- **A changed picture keeps its name.** Scripts get the hash of their content in their name, and these files do not. Let the browser ask each time whether a file is still current, or put a version in the name yourself. [Caching headers](/docs/recipes/caching-headers) has both.
- **`public/index.html` is not copied.** The build writes that page itself, from the `index.html` of the project, and warns you. In a production build the page of a route wins too, without a word: `/about` replaces `public/about/index.html`.
- **A link in these folders is copied as the file it points to,** if that file is in the project. One to a folder, to nothing or out of the project is left out with a warning, and `thane build --prod` then fails.
