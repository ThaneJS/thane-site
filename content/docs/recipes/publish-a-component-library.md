---
title: Share or publish components
heading: Publish a component library with Thane
description: Components from an npm package cannot be used in a template, as packages are not compiled. Share their source, or publish a function that starts them.
group: Working with other code
order: 1940
status: not-supported
since: 0.2.0
checked: 2026-12-27
comingFrom:
  react: "A package of components with `react` as a peer dependency, built with Vite's library mode or `tsup`."
  vue: "A package of components with `vue` as a peer dependency, built with Vite's library mode."
  svelte: "`svelte-package`, which publishes the source for the app to compile."
  solid: "A package with a `solid` export condition, which publishes the source for the app to compile."
  angular: "`ng-packagr` and the Angular Package Format."
related: [/docs/recipes/micro-frontends, /docs/recipes/custom-elements, /docs/recipes/path-aliases, /docs/concepts/how-the-compiler-works]
---

A package with a `StarRating` that any Thane app installs and writes as `${StarRating({ … })}` is not possible today. Thane compiles the files of your project, and leaves everything in `node_modules` as it is. A component from there is refused in a template with `THANE403`, also when the package is a link into your own repository.

Two forms do work. Which one fits depends on who uses the components.

## Your own apps: share the source {#share-the-source}

Two apps in one repository can compile the same files. Keep the components in a folder of their own, and point an alias at it in each app:

```json title="apps/shop/tsconfig.json"
{
  "extends": "thane/tsconfig.json",
  "compilerOptions": {
    "paths": { "tea-ui": ["../../packages/tea-ui/src/index.ts"] }
  },
  "include": ["src/**/*.ts", "../../packages/tea-ui/src/**/*.ts", ".thane/types/**/*.d.ts"]
}
```

```ts title="apps/shop/src/app/components/Review.ts" unchecked="the alias is in the tsconfig.json of the reader's project"
import { defineComponent, html, signal } from 'thane';
import { StarRating } from 'tea-ui';

export const Review = defineComponent(() => {
  const stars = signal(3);
  return html`${StarRating({ label: 'Assam', stars, onPick: (next) => stars(next) })}`;
});
```

These are full components. Props are checked, signals can be passed, and `thane dev` updates them in place. Install `thane` at the root of the repository, where both folders find it. Do not list `tea-ui` in `dependencies`: the alias is what finds it, and a workspace link would lead through `node_modules`.

Components that an app does not use are left out of its bundle when the library says that its files do nothing by themselves:

```json title="packages/tea-ui/package.json"
{
  "name": "tea-ui",
  "private": true,
  "sideEffects": false
}
```

Component names have to differ across the library and the app, as they do inside one app.

## Everyone else: publish a function {#publish-a-function}

A built package holds the component together with the code that runs it. It exports a function that takes an element, and whoever uses it needs no Thane:

<Example id="publish-a-component-library" codeOnly />

```json title="package.json"
{
  "name": "tea-rating",
  "version": "1.0.0",
  "type": "module",
  "files": ["dist/index.js", "index.d.ts"],
  "exports": {
    ".": { "types": "./index.d.ts", "default": "./dist/index.js" }
  },
  "scripts": {
    "build": "thane build --prod --entry ./src/index.ts --no-hash-file-names"
  }
}
```

The build writes no type declarations, so `index.d.ts` is a file you keep by hand:

```ts title="index.d.ts" unchecked="type declarations of a package, without code to run"
export type RatingOptions = { label: string; stars: number; onPick: (stars: number) => void };

export declare const startRating: (
  target: HTMLElement,
  options: RatingOptions,
) => { setStars: (next: number) => void; stop: () => void };
```

An app uses it as it uses [any library that draws by itself](/docs/recipes/use-a-dom-library). This one is a Thane app, and could be anything:

```ts title="src/app/components/Review.ts" unchecked="it imports the package of this page, which is not installed here"
import { defineComponent, effect, html, onCleanup, ref, signal } from 'thane';
import { startRating } from 'tea-rating';

export const Review = defineComponent(() => {
  const place = ref<HTMLDivElement>();
  const stars = signal(3);

  return {
    template: html`
      <div ${place}></div>
      <p>${stars()} stars <button @click=${stars(0)}>Clear</button></p>
    `,
    onMount: () => {
      const rating = startRating(place.el, { label: 'Assam', stars: stars(), onPick: (next) => stars(next) });
      effect(() => rating.setStars(stars()));
      onCleanup(rating.stop);
    },
  };
});
```

`services/KeptNames.ts` is part of the package for a reason. A production build shortens component names, the app's as well as the package's, and both start from the same short ones. The styles of one would then reach the other. A name that stands in the code as text is kept.

## Variations {#variations}

### A tag {#a-tag}

If the package defines [a custom element](/docs/recipes/custom-elements), an app writes `<tea-rating stars="3">` in its template and listens with `@rated`. That is the closest to a component from a package, and it works in every framework.

### Helpers without a template {#helpers}

Stores, formatters and other functions that use `signal()` or `computed()` need no compiling. A package may export those, with `thane` as a peer dependency, so that the app and the package share one copy. An [async computed](/docs/guide/loading-data) is the exception, as the build compiles it.

## Pitfalls {#pitfalls}

- **A signal is no option of a built package.** The package has its own copy of the runtime. Pass plain values in, and callbacks for what comes out.
- **One package for each component is heavy.** Each carries the runtime. Export several functions from one entry, and they share it.
- **The build writes an `index.html` as well.** `"files"` in `package.json` keeps it out of the package.
