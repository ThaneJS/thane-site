---
title: Run the checks in CI
heading: Run the checks of a Thane app in CI
description: Four commands on each pull request, with the version of Bun that your Thane builds with. A workflow for GitHub Actions, and what to take elsewhere.
group: Testing
order: 1640
status: built-in
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`eslint` with the hooks plugin and `tsc --noEmit` as two steps. `thane check` is both."
  vue: "`vue-tsc` and `eslint-plugin-vue`. `thane check` is both."
  svelte: "`svelte-check`. `thane check` has its place, and the rules on reactivity with it."
  solid: "`tsc` and `eslint-plugin-solid`. `thane check` is both."
  angular: "`ng lint`, and the template checks of `ng build`. `thane check` is both, without a build."
related: [/docs/reference/cli, /docs/guide/testing, /docs/recipes/linting-and-formatting, /docs/agents/the-check-loop]
---

A pull request should say by itself whether the app still builds, and whether anything in it reads a value once that was meant to follow. This workflow says both:

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      # The Bun that package.json names: Thane builds with one version
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version-file: package.json
      - run: bun install --frozen-lockfile
      - run: bunx thane check
      - run: bun test src
      - run: bunx playwright install --with-deps
      - run: bun run test:e2e
```

## How it works {#how-it-works}

**`bun-version-file`** reads `engines.bun` in `package.json`, which `thane init` wrote. A Thane builds with one version of Bun and stops on any other, so a workflow with `bun-version: latest` breaks on the day Bun releases.

**`thane check`** reports what a build would, without building: type errors, the rules on reactivity, and mistakes in templates. It ends with status 1 when it finds an error, and that fails the step. A warning does not.

**`bun test src`** runs [the tests of stores and helpers](/docs/recipes/test-state). The folder keeps it away from Playwright's `*.spec.ts` files.

**`bun run test:e2e`** is a script of the project, `playwright test`. Playwright builds the app for production and starts it, so the build is tested here as well. [Write end-to-end tests](/docs/recipes/end-to-end-tests) has its configuration. `--with-deps` installs the system libraries that the browsers need.

The order is from fast to slow. What a type error would tell you is not worth waiting for three browsers.

## Variations {#variations}

### Errors beside the lines they are about {#annotations}

`thane check --json` prints one object on a line for each error. A few lines turn them into the annotations that GitHub shows in a diff:

```ts title="scripts/annotate.ts" unchecked="a script for the workflow, which never reaches the page"
for await (const line of console) {
  if (!line) continue;
  const { severity, file, line: at, column, code, message } = JSON.parse(line);
  const text = message.replaceAll('%', '%25').replaceAll('\n', '%0A');
  console.log(`::${severity} file=${file},line=${at},col=${column},title=${code}::${text}`);
}
```

```yaml
- shell: bash
  run: bunx thane check --json | bun scripts/annotate.ts
```

`shell: bash` is needed for its `pipefail`. Without it the step takes the status of the script, which is always 0, and a failed check passes.

### More than one entry {#more-entries}

The type check covers every file of `tsconfig.json`, and the rules cover the files that the entry imports. A project with a second entry, such as the stages of [component tests](/docs/recipes/test-a-component), runs the check for each:

```yaml
- run: bunx thane check
- run: bunx thane check --entry ./src/testing/stages.ts
```

### Another CI service {#another-service}

Nothing here belongs to GitHub except the two actions. Install Bun with the version from `package.json`, and run the same commands. On an image that has Node and npm alone, Bun can be a package of the project:

```sh
npm install --save-dev bun@1.5.0
```

## Pitfalls {#pitfalls}

- **`thane check` needs no build, and `tsc` alone is not enough.** The TypeScript compiler finds the type errors and none of the `THANE` codes.
- **A build in CI has no `.env.local`.** That file is on your machine and should not be in the repository. Give the step the [variables](/docs/recipes/environment-variables) it needs as `env`.
- **Move `engines.bun` when you update Thane.** `bunx thane --version` prints the version of Bun that it wants.
