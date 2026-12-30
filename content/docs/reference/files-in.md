---
title: filesIn
heading: filesIn()
description: Reads the files of the project that match a pattern, for src/build.ts. Under thane dev the build file runs again when one of them changes.
group: API of thane/build
order: 272
since: 0.6.0
checked: 2026-12-30
errors: [THANE439]
related:
  - /docs/guide/build-file
  - /docs/reference/define-build
---

<Signature of="filesIn" />

The [build file](/docs/guide/build-file) could read files with what Bun offers. This does it in one call, and tells `thane dev` which files to watch.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `pattern` | `string` | A path from the folder of the project. `*` is any part of a name, `**` any folders, and `{json,csv}` one of several |

## Returns {#returns}

A list of [`TextFile`](#text-file), in the order of the paths. Files in `node_modules`, in the output and in folders that start with a dot are left out.

It throws when no file matches.

## Example {#example}

<Example id="build-file" />

## TextFile {#text-file}

`{ path, text }`. The path starts at the folder of the project and has forward slashes on every system, as in `content/recipes/rye.md`.

## Caveats {#caveats}

- **It reads text.** For the bytes of an image, use `Bun.file()` or `node:fs` with the path.
- **It works in the build file alone,** and in the modules that it imports.

## Common mistakes {#common-mistakes}

A page has no files to read:

<Example id="thane439" />
