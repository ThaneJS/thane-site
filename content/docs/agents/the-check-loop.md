---
title: The check loop
description: Write, run thane check, do what the fix line says, repeat. How an agent uses it, and the JSON for scripts and hooks.
order: 30
checked: 2026-12-30
keywords: [thane check, json, jsonl, fix line, hook, harness, CI, feedback loop]
related:
  - /docs/agents/set-up-an-agent
  - /docs/reference/cli
  - /docs/recipes/run-checks-in-ci
  - /errors
---

An agent writes a draft, runs one command, and reads what to change. Here is a draft with three habits from another framework in it, and what the check says to each:

<Example id="the-check-loop-draft" />

Nothing in that output has to be looked up. Each `fix:` line has the code to write, with the names from the file. The agent writes the three lines, runs the check again, and gets `Check passed.`

## The three steps {#steps}

1. **Write** the change, in as many files as it takes.
2. **Check** with `thane check`. It covers types, rules and templates in one run, and reports every mistake at once.
3. **Fix** what is listed, then go back to step 2. The work is done when the last line is `Check passed.` and the exit status is 0.

The check writes no bundle, so it can run after every change and beside a `thane dev` that is open.

## Reading a diagnostic {#reading}

```text
src/components/TeaBasket.ts:8:28 - error THANE417: `count` was read once from `teas()` in setup and will not update.
  fix: Read `teas().length` in the template, make `count` a `computed`, or `untrack()` the read if once is meant.
  docs: https://github.com/thanejs/thane/blob/master/docs/lint-rules.md#thane417
Check failed with 1 error.
```

The first line has the place, the severity, the code and what is wrong. The second says what to write. The third is for a person who wants the reason. The same page of this site is `/errors/thane417`, or `/errors/thane417.md` as Markdown.

A type error has TypeScript's own words and a code such as `TS2322`, and no `fix:` line. One of them is worth knowing: `TS1360`, naming a type that starts with `Thane`. It means that a `${…}` holds something its place does not take, such as an object in a text.

A warning is printed and does not fail the check. The line before the last one counts them.

## As JSON {#json}

`thane check --json` prints one object on a line for each diagnostic, and nothing else. A project without a problem prints nothing, and the exit status is the same as without the flag. This is one line of it, spread out to be read:

```json
{
  "code": "THANE417",
  "severity": "error",
  "file": "src/components/TeaBasket.ts",
  "line": 8,
  "column": 28,
  "message": "`count` was read once from `teas()` in setup and will not update.",
  "fix": "Read `teas().length` in the template, make `count` a `computed`, or `untrack()` the read if once is meant.",
  "docs": "https://github.com/thanejs/thane/blob/master/docs/lint-rules.md#thane417"
}
```

| Key | Value |
| --- | --- |
| `code` | `THANE417`, a TypeScript code such as `TS2322`, or `BUILD` for an error of the bundler |
| `severity` | `"error"` or `"warning"`. Only an error fails the check |
| `file` | From the folder the command ran in, with forward slashes. `null` when it is about no file |
| `line`, `column` | Counted from 1. `null` when it is about the file as a whole |
| `message` | What is wrong, in one sentence |
| `fix` | What to write. `null` for a type error and for `BUILD` |
| `docs` | The entry for the code. `null` for a type error and for `BUILD` |

The eight keys are always there.

## In a hook or a workflow {#automation}

Many agents can run a command after each edit or before they finish. Give them the plain form: the words are written to be read, and they are shorter than the JSON. The JSON is for a program that counts, filters or writes annotations.

```sh
thane check --json | jq -r 'select(.severity == "error") | "\(.file):\(.line) \(.code) \(.fix // .message)"'
```

An agent that is told to go on until the status is 0 needs a limit. When the same code comes back for the same line three times, stop and look at it yourself. In a workflow, run the check before the tests: [run checks in CI](/docs/recipes/run-checks-in-ci).

## From a program {#from-a-program}

A tool that runs in Bun can check code that is in no project, such as an answer of a model before it is shown. [`checkFiles()`](/docs/reference/check-files) takes the files as an object and gives the same objects as `--json`:

```ts unchecked="a script for Bun, and no part of an app"
import { checkFiles } from 'thane/check';

const found = await checkFiles({ 'src/main.ts': code });
```

## Where the loop ends {#limits}

- **A passed check is about reactive code and types.** Whether the total is right is for a test.
- **Files that nothing imports are checked for types alone.** An agent that writes a component and forgets to use it gets no errors from it.
- **A build error can hide behind an install.** Without `node_modules`, the check has only missing modules to report. Install first.
- **Six mistakes need a running page:** [what only a running app shows](/docs/reference/reactivity-rules#only-a-running-app).
- **The rules can be turned off** in `thane.config.json`. If an agent may edit that file, look at it in the review.
