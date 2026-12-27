---
title: Analyse the bundle
heading: Analyse the bundle of a Thane app
description: Read the sizes that a build prints, open the metafile that --analyze writes, and find out why a module is in the main file.
group: Performance
order: 1330
status: built-in
since: 0.3.0
checked: 2026-12-27
keywords: [bundle size, bundle analyzer, metafile, tree shaking, chunk size, webpack-bundle-analyzer]
comingFrom:
  react: "`rollup-plugin-visualizer` with Vite, or `@next/bundle-analyzer`."
  vue: "`rollup-plugin-visualizer` with Vite."
  svelte: "`rollup-plugin-visualizer` with Vite."
  solid: "`rollup-plugin-visualizer` with Vite."
  angular: "`ng build --stats-json`, with an analyser for esbuild's metafile."
related: [/docs/recipes/lazy-pages, /docs/recipes/load-code-on-demand, /docs/guide/building, /docs/concepts/what-ships]
---

A page you load lazily ought to be in a file of its own. In the shop below it is not, and the build says so to anyone who knows where to look:

```pm
exec thane build --prod --gzip --analyze
```

```text file=The end of what it prints
main-g982hjzk.js  Size: 6.65 KB (gzip: 2.98 KB, br: 2.63 KB)
main-9h9efx78.js  Size: 2.34 KB (gzip: 1.28 KB, br: 1.14 KB)
teas.page-cr6nrayf.js  Size: 0.21 KB (gzip: 0.18 KB, br: 0.15 KB)
tea.page-009qjnqr.js  Size: 0.05 KB (gzip: 0.07 KB, br: 0.06 KB)
```

`tea.page` has 0.05 KB. A page with a template cannot be that small, so its code went somewhere else.

## How it works {#how-it-works}

### The files {#the-files}

There is a file for each entry and one for each `import()`. What several of them need goes into a shared one. Here that is the second `main-…`. The names carry a hash of the content, and the sizes after `gzip` and `br` are what travels over the network.

### What is in them {#what-is-in-them}

`--analyze` writes `.thane/metafile.json`, which lists each file of the output with the sources in it. The format is esbuild's, so tools for such files can read it, among them [esbuild's own page](https://esbuild.github.io/analyze/), which draws it.

For a quick look a script of ten lines is enough:

```js file=tools/sizes.js unchecked="a script for Bun, which is not part of the app"
const { outputs } = await Bun.file('.thane/metafile.json').json();

for (const [file, { bytes, inputs, entryPoint }] of Object.entries(outputs)) {
  console.log(`${file}  ${bytes} bytes${entryPoint ? `  (${entryPoint})` : ''}`);
  const parts = Object.entries(inputs).sort(([, a], [, b]) => b.bytesInOutput - a.bytesInOutput);
  for (const [source, { bytesInOutput }] of parts.slice(0, 5)) {
    console.log(`  ${String(bytesInOutput).padStart(6)}  ${source}`);
  }
}
```

```text file=bun tools/sizes.js
dist/main-g982hjzk.js  6805 bytes  (src/main.ts)
    5740  node_modules/thane/dist/runtime/router.js
     720  node_modules/thane/dist/runtime/router-loading.js
     296  src/routes.ts
       6  src/main.ts
       0  node_modules/thane/dist/runtime/index.js
dist/main-9h9efx78.js  2395 bytes
    1023  node_modules/thane/dist/runtime/signal.js
     885  node_modules/thane/dist/runtime/component.js
     461  src/tea.page.ts
       0  node_modules/thane/dist/runtime/internal.js
```

There it is: `src/tea.page.ts`, with 461 bytes, in the file that everybody downloads.

### Who asked for it {#who-asked}

The other half of the metafile, `inputs`, has the imports of each source. Turn them round and ask who imports the page:

```js file=tools/why.js unchecked="a script for Bun, which is not part of the app"
const wanted = process.argv[2];
const { inputs } = await Bun.file('.thane/metafile.json').json();

for (const [file, { imports }] of Object.entries(inputs)) {
  for (const { path, kind } of imports) if (path === wanted) console.log(`${file}  ${kind}`);
}
```

```text file=bun tools/why.js src/tea.page.ts
src/main.ts  import-statement
```

`main.ts` imports a constant from the page, the number of teas, and the whole module came with it. With the constant in a file of its own, the next build has `tea.page` at 0.51 KB, and the shared file is that much smaller.

## Variations {#variations}

### A limit in CI {#a-limit-in-ci}

Add up the `bytes` of the files a first visit needs, and end the script with `process.exit(1)` when they pass a number that you have chosen. The number is less important than the moment: whoever adds a large library hears of it in that pull request.

### Look at the minified code {#look-at-the-code}

`thane build --prod --sourcemap` writes source maps, and the "Coverage" panel of Chrome then shows which lines of your sources ran while the page loaded. What never ran is a candidate for [loading on demand](/docs/recipes/load-code-on-demand).

## Pitfalls {#pitfalls}

- **Comparing raw sizes.** Text compresses to about a third, and pictures do not at all. Compare the `br` column, which is what most hosts send.
- **Adding up everything.** A visitor downloads the entry, the shared files and one page. The total that the build prints counts every page of the app.
- **A development build.** It is neither minified nor free of the code for diagnostics. Only `--prod` says something about size.
- **A library with one entry.** Some packages cannot be taken apart, and one function brings all of it. The metafile shows them as one large input. Look for an entry such as `library/part`, or load it when it is needed.
