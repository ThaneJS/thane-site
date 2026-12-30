---
title: Error codes
description: Every error and warning of the Thane build, by its code, with the cause and the code to write instead.
layout: docs
kind: reference
checked: 2026-12-27
keywords: [THANE, diagnostics, lint rules, compiler errors, warnings, fix]
related:
  - /docs/reference/reactivity-rules
  - /docs/reference/configuration
  - /docs/agents/the-check-loop
  - /docs/project/troubleshooting
---

Each problem that `thane check` or a build finds has a code. The code has a page here, with the reason, an example that fails and the same example mended.

```text
src/pages/Cart.ts:9:20 - error THANE417: `double` was read once from `count()` in setup and will not update.
  fix: Read `count() * 2` in the template, make `double` a `computed`, or `untrack()` the read if once is meant.
  docs: https://github.com/thanejs/thane/blob/master/docs/lint-rules.md#thane417
```

The first line has the file, the line and the column, then the severity, the code and what is wrong. Most terminals and editors open the place when you click it. The second line, `fix:`, says what to write, with the names from your own file. The third leads to the entry for the code.

A type error comes from TypeScript and has its code (`TS2322`) and no `fix:` line. An error with the word `BUILD` in place of a code comes from the bundler, most often because a file it was told to import is not there.

Every mistake of a file is printed in one run, each of them once. An error stops the build. A warning is shown and the build goes on.

## Which numbers mean what {#numbers}

| Codes | Reported by | Can `lint` change the severity? |
| --- | --- | --- |
| `THANE006` to `THANE018` | The compiler, for a template it cannot compile correctly | No |
| `THANE200` to `THANE203` | The build itself, before it compiles | No |
| `THANE400` to `THANE438` | The lint rules and the type check | Yes, except `THANE425`, `THANE426` and part of `THANE404` |

How to turn a rule off or make it a warning is in [configuration](/docs/reference/configuration#lint). The rules read your own files. A package in `node_modules` is not checked.

Reading a list of codes is no way to learn Thane. When you want to know what the build can catch, and why it does, start with the [reactivity rules](/docs/reference/reactivity-rules).

## All codes {#all-codes}

<ErrorList />
