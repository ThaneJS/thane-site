---
title: defineBuild
heading: defineBuild()
description: The default export of src/build.ts. It says which pages, texts and files a build writes besides the app.
group: API of thane/build
order: 270
since: 0.6.0
checked: 2026-12-30
errors: [THANE439]
related:
  - /docs/guide/build-file
  - /docs/reference/files-in
  - /docs/guide/prerendering
---

<Signature of="defineBuild" />

The build looks for `src/build.ts` beside your `main.ts`, runs it, and does what its default export says. An app without the file is built as ever.

## Parameters {#parameters}

One object, the [`BuildFile`](#build-file). Each of its fields may be left out.

## Returns {#returns}

The same object. The function is there for the types: a pattern that is no route of the app, and a page that lacks a parameter, are errors where you write them.

## Example {#example}

<Example id="build-file" />

## BuildFile {#build-file}

| Field | Type | What the build does |
| --- | --- | --- |
| `pages` | for each route with parameters, a list of values | Writes a page for each. A value is a text or a number, and is encoded for the address |
| `texts` | Markdown by its place in `content/` | Reads it as if the file were there, and in the place of one that is |
| `files` | text or bytes by address, `'/prices.json'` | Writes the file. Its folders are made too |

## Usage {#usage}

### A page for each product {#pages}

```ts title="src/build.ts" unchecked="a build file, which runs where the app is built"
import { defineBuild, filesIn } from 'thane/build';

const products = filesIn('data/products/*.json').map(({ text }) => JSON.parse(text) as { id: number });

export default defineBuild({ pages: { '/products/:id': products.map(({ id }) => ({ id })) } });
```

For a route such as `/docs/*` the value is the rest of the address: `{ '*': 'guide/signals' }`.

### Add to a text that is written {#add-to-a-text}

A text with the name of a file takes its place. Read the file, change the words, and give it back under its name:

```ts title="src/build.ts" unchecked="a build file, which runs where the app is built"
import { defineBuild, filesIn } from 'thane/build';

const year = String(new Date().getFullYear());
const texts = filesIn('content/**/*.md').map(({ path, text }) => [path.slice('content/'.length), text.replaceAll('{year}', year)]);

export default defineBuild({ texts: Object.fromEntries(texts) });
```

An error in such a text is reported at the line of the file it came from.

## Caveats {#caveats}

- **It runs on the machine that builds,** in Bun, and has all that Bun has. Nothing of it is in the app.
- **What it throws ends the build.** The message has the line of the build file.
- **An address has one writer.** Two of them are an error that names both.
