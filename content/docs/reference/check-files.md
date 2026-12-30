---
title: checkFiles
heading: checkFiles()
description: Checks Thane code that is in no project, such as an example in a guide or what a coding agent has written. It gives what the build would say.
group: API of thane/check
order: 280
since: 0.6.0
checked: 2026-12-30
related:
  - /docs/agents/the-check-loop
  - /docs/reference/cli
  - /docs/recipes/run-checks-in-ci
---

<Signature of="checkFiles" />

`thane check` reads a project on your disk. This function takes the files as an object, so a tool can ask about code that exists nowhere yet. The answer has the same errors and the same fixes.

It is for programs that run in Bun: a script, a test, a server of tools for an agent. An app that runs in the browser cannot import it ([THANE439](/errors/thane439)).

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `files` | text by path, `{ 'src/main.ts': code }` | The files of the app, from the folder of the project. Without a `tsconfig.json` it is the one of `thane init` |
| `options` | [`CheckOptions`](#check-options) | Where to start, and the severity of rules |

## Returns {#returns}

A promise of a list of [`CheckDiagnostic`](#check-diagnostic), by file and line. The list is empty when nothing is wrong.

## Example {#example}

A script that asks about one component, and prints what to change:

```ts unchecked="a script for Bun, and no part of an app"
import { checkFiles } from 'thane/check';

const code = `
import { defineComponent, html, mount, signal } from 'thane';

const Counter = defineComponent(() => {
  const count = signal(0);
  return html\`<button @click=\${() => count(count() + 1)}>\${count}</button>\`;
});
mount(Counter);
`;

for (const { file, line, code: name, message, fix } of await checkFiles({ 'src/main.ts': code })) {
  console.log(`${file}:${line} ${name} ${message}\n  ${fix}`);
}
```

It prints that `count` is a signal and is shown without its call, with the fix `count()`.

## Usage {#usage}

### Many examples at once {#many}

Each entry is an app of its own. Hundreds of them take little more time than one, as the compiler starts once:

```ts unchecked="a script for Bun, and no part of an app"
const found = await checkFiles(
  { 'src/one.ts': one, 'src/two.ts': two },
  { entries: ['src/one.ts', 'src/two.ts'] },
);
```

Give an example with a route table a call of its own. Its paths are types, and all entries of one check share them.

## CheckOptions {#check-options}

| Field | Type | What it is |
| --- | --- | --- |
| `entries` | `string[]` | The modules to start from. `['src/main.ts']` when you give none |
| `lint` | severities by code | As `lint` in `thane.config.json`: `{ THANE418: 'off' }` |

## CheckDiagnostic {#check-diagnostic}

| Field | What it is |
| --- | --- |
| `severity` | `'error'` or `'warning'` |
| `code` | `THANE414`, or the code of TypeScript, `TS2322` |
| `message`, `fix`, `docs` | What is wrong, what to write, and where that is explained |
| `file`, `line`, `column` | Where, or `null` when it is about no file or no line |

## Caveats {#caveats}

- **The files are put into a folder for the time of the check,** `.thane/check-…` where your script runs, and are removed again.
- **It runs none of the code.** A mistake that shows only in the browser is not found.
- **Imports of packages** are found when they are installed where your script runs.
