---
title: Lint and format the code
heading: Lint and format a Thane app
description: thane check has the types and the rules on reactivity. Change what a rule does, format the templates with Prettier, and do both before a commit.
group: Tooling
order: 1760
status: built-in
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`eslint-plugin-react-hooks` with its `exhaustive-deps` rule, and Prettier."
  vue: "`eslint-plugin-vue` with `vue-tsc`, and Prettier."
  svelte: "`svelte-check` with `eslint-plugin-svelte`, and `prettier-plugin-svelte`."
  solid: "`eslint-plugin-solid`, and Prettier."
  angular: "`angular-eslint`, the `strictTemplates` option of the compiler, and Prettier."
related: [/errors, /docs/reference/configuration, /docs/start/editor-setup, /docs/recipes/run-checks-in-ci, /docs/reference/reactivity-rules]
---

The rules for Thane code are part of Thane. There is no plugin to install, and they run in the check, the dev server and every build, so nobody can forget them:

```pm
exec thane check
```

```text
src/pages/Cart.ts:9:20 - error THANE417: `double` was read once from `count()` in setup and will not update.
  fix: Read `count() * 2` in the template, make `double` a `computed`, or `untrack()` the read if once is meant.
  docs: https://github.com/thanejs/thane/blob/master/docs/lint-rules.md#thane417
Check failed with 1 error.
```

## How it works {#how-it-works}

Each message has a code, the place, what is wrong and what to write instead. The [error reference](/errors) has a page for every code, with the code that causes it and the fix, both compiled.

A rule reports an error, which stops the build, or a warning, which does not. Whether a rule suits your project is up to you. `"lint"` in the config file sets it by code:

```json title="thane.config.json"
{
  "lint": {
    "THANE423": "warning",
    "THANE424": "error",
    "THANE411": "off"
  }
}
```

This project is moving its hand-written loads to async computeds, so `THANE423` shows them and lets the build go on. A `fetch` that is not cancelled (`THANE424`) stops it. Mounting twice on one target (`THANE411`) is done on purpose here.

The errors of the compiler itself, such as an attribute in another framework's syntax, cannot be turned off. Their code would not come out right.

### Formatting {#formatting}

Prettier formats the HTML in `html` templates and the CSS in `css` templates by itself. These are the options that Thane's own code has:

```pm
add-dev prettier
```

```json title=".prettierrc"
{
  "singleQuote": true,
  "printWidth": 120,
  "htmlWhitespaceSensitivity": "strict"
}
```

```json title="package.json"
{
  "scripts": {
    "check": "thane check",
    "format": "prettier --write src"
  }
}
```

## Variations {#variations}

### Before each commit {#before-a-commit}

A Git hook needs no package. Put this in `.githooks/pre-commit`, and turn it on with `git config core.hooksPath .githooks`:

```sh title=".githooks/pre-commit"
#!/bin/sh
bunx prettier --check src && bunx thane check
```

### With ESLint beside it {#eslint}

ESLint can still check what is not about Thane, such as the order of imports. It sees a template as a string and has nothing to say about it. Leave the types to `thane check`, which runs TypeScript's own check.

### For another tool {#for-a-tool}

`thane check --json` prints one object on a line for each message, with `code`, `severity`, `file`, `line`, `column`, `message`, `fix` and `docs`. [Run the checks in CI](/docs/recipes/run-checks-in-ci) turns it into comments on a pull request.

## Pitfalls {#pitfalls}

- **There is no comment that turns a rule off for one line.** The severity is per project. When a rule is wrong about one place, rewrite the place, or lower the rule to a warning.
- **A line break between two buttons is no space.** Prettier may turn `</button> <button>` into two lines when they get too long, and in a Thane template the buttons then touch. Set the distance in CSS with `gap`.
- **A file that nothing imports has no rules.** The type check reads all of `src`, but the rules follow the imports from the entry.
