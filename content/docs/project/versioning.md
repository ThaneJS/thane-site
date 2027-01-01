---
title: Versioning
description: What a version number of Thane tells you, what may change before 1.0, and which releases get fixes.
order: 30
checked: 2026-12-27
keywords: [semver, semantic versioning, breaking changes, stability, support, release policy, engines]
related:
  - /docs/project/releases
  - /docs/project/upgrading
  - /docs/reference/renamed-apis
  - /docs/concepts/design-decisions
---

Thane is at version 0.2 and has not reached 1.0. Under [semantic versioning](https://semver.org/) that means that any release may change what an app has to write, and the next one does. The changelog lists each such change under "Breaking", with the old and the new form.

## What is public {#what-is-public}

| Module | For apps? |
| --- | --- |
| `thane`, `thane/router`, `thane/content`, `thane/build`, `thane/check` | Yes. Every export is in the [API reference](/docs/reference/api) |
| `thane/tsconfig.json` | Yes, to extend |
| `thane/runtime` | No. It is what compiled code imports, and changes with the compiler |
| `thane/client` | Not any more. The types of `.css` imports come with `thane` |

The commands, their flags and the keys of the config file are public too, and so is the shape of `thane check --json`. The words of an error message are not. Match its code.

## A build is tied to three versions {#three-versions}

**Thane and Bun.** Each version of Thane builds with one exact version of Bun, and stops on any other. A new Bun reaches you with a new Thane. `thane --version` prints both, and `engines.bun` in `package.json` tells a workflow or a host which one to install.

**Thane and TypeScript.** The compiler comes with the TypeScript it uses, as a dependency with a fixed version. Your editor may use another one, though the check is the word that counts.

**Compiled code and the runtime.** What the compiler writes is made for the runtime of the same version. An app is always built in one go, so this never shows. A component library that is published compiled has to be built again for a new version of Thane.

## New rules may break a build {#new-rules}

A release may refuse code that the one before it built. The page was usually wrong already, and nobody had been told. When you cannot fix it on the spot, set the rule to `"warning"` or `"off"` in [the config file](/docs/reference/configuration#lint). The error codes of the template compiler cannot be set.

## Which versions get fixes {#support}

Fixes are made for the newest 0.x release and on the `master` branch. Older releases are not patched. The [security policy](https://github.com/thanejs/thane/blob/master/SECURITY.md) names the versions that are supported today.

## Staying on one version {#pinning}

Pin the exact version while Thane is below 1.0, and read the [release notes](/docs/project/releases) before you move:

```json title="package.json"
{
  "engines": { "bun": "1.5.0" },
  "dependencies": { "thane": "0.7.0" }
}
```

The other way is the lock file, which holds everyone on one version until somebody updates it on purpose. Commit it in either case.

These docs describe the newest version on npm.
