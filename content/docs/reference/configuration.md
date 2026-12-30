---
title: Configuration
description: Every option of thane.config.json, with its type, its default and an example, and how to set the severity of a lint rule.
order: 30
checked: 2026-12-27
keywords: [thane.config.json, thane.config.jsonc, options, lint severity, define, outDir, base, publicDir]
related:
  - /docs/reference/cli
  - /docs/guide/building
  - /docs/recipes/environment-variables
  - /docs/recipes/base-path
  - /errors
---

A Thane app builds without a config file. Add `thane.config.json` beside `package.json` when a flag has to be the same for everyone who builds the project:

```json title="thane.config.json"
{
  "outDir": "public_html",
  "port": 3000,
  "commands": {
    "build": { "prod": true, "gzip": true }
  }
}
```

With this file, `thane build` makes a production build with compressed copies, and `thane dev` runs on port 3000.

## How the file is read {#how-it-is-read}

The first of these that sets an option wins:

1. A flag on the command line.
2. The command's own section in `"commands"`. The sections are `"build"`, `"dev"`, `"serve"`, `"types"` and `"check"`, and each takes every option on this page.
3. The top level of the file.
4. The default.

Relative paths start from the folder of the config file, and those of a flag from the folder you are in. A `thane.config.jsonc` works in the same way and may hold comments. To load a file from somewhere else, use `--config <path>`.

A key that Thane does not know is a warning and not an error: `Unknown key 'outdir' in thane.config.json is ignored; did you mean 'outDir'?` A file that is not valid JSON stops the command. `"$schema"` is accepted and ignored.

## Files and folders {#files-and-folders}

| Key | Type | Default | Example | What it sets |
| --- | --- | --- | --- | --- |
| `"entry"` | string | `"./src/main.ts"` | `"./src/admin.ts"` | The file the app starts from |
| `"html"` | string | `"./index.html"` | `"./src/page.html"` | The page the app is put in |
| `"outDir"` | string | `"./dist"` | `"public_html"` | Where the build goes |
| `"assetsDir"` | string | `"./src/assets"` | `"./static"` | A folder copied to `assets` in the output |
| `"publicDir"` | string | `"./public"` | `"./root-files"` | A folder copied to the root of the output |
| `"emptyOutDir"` | boolean | `true` | `false` | Empties the output folder before a build |

`"publicDir"` is for files that need a fixed address, such as `robots.txt` and `favicon.ico`. When `"assetsDir"` is `"./public"`, there is no default public folder. More: [static assets](/docs/recipes/static-assets).

`"emptyOutDir"` reaches no folder outside the project, whatever it says. Only `--empty-out-dir` on the command line does.

## What a build makes {#what-a-build-makes}

| Key | Type | Default | Example | What it sets |
| --- | --- | --- | --- | --- |
| `"prod"` | boolean | `false` | `true` | A production build. `thane dev` leaves it aside |
| `"prerender"` | boolean | `false` | `true` | Each page is written with its content. It needs `"prod"` |
| `"gzip"` | boolean | `false` | `true` | A `.gz` and a `.br` file beside each text file |
| `"base"` | string | `"/"` | `"/shop/"` | Where the app is served from: a path that starts with `/`, or an `http(s)` address |
| `"splitting"` | boolean | `true` | `false` | A chunk for each lazy page and each `import()` |
| `"hashFileNames"` | boolean | `true` | `false` | A content hash in the names of entry files. A chunk always has one |
| `"sourcemap"` | boolean | `true`, and `false` with `"prod"` | `true` | Source maps |
| `"dropConsole"` | boolean | `true` | `false` | Strips `console` calls from a production build |
| `"dropDebugger"` | boolean | `true` | `false` | Strips `debugger` from a production build |
| `"legalComments"` | string | `"none"` | `"linked"` | Licence comments of packages: `"none"`, `"eof"`, `"linked"` or `"external"` |
| `"analyze"` | boolean | `false` | `true` | The bundler's metafile in `.thane/metafile.json` |

A development build keeps `console` and `debugger`, whatever these keys say.

## Checks {#checks}

| Key | Type | Default | Example | What it sets |
| --- | --- | --- | --- | --- |
| `"strictTypeCheck"` | boolean | `true` | `false` | Whether a type error stops a build. `thane check` fails on one either way |
| `"lint"` | object | `{}` | `{ "THANE411": "off" }` | The severity of a rule, by its code: [below](#lint) |

## The local server {#the-local-server}

| Key | Type | Default | Example | What it sets |
| --- | --- | --- | --- | --- |
| `"port"` | number | `4200` | `3000` | The port of `thane dev` and `thane serve` |
| `"host"` | string or boolean | `"localhost"` | `"0.0.0.0"` | The address it listens on. `true` is `"0.0.0.0"`: every interface of the machine |
| `"open"` | boolean | `false` | `true` | Opens a browser when the server starts |

## Values built into the app {#values}

| Key | Type | Default | Example | What it sets |
| --- | --- | --- | --- | --- |
| `"define"` | object of strings | `{}` | `{ "__VERSION__": "\"1.4.0\"" }` | Constants that are replaced in the code |
| `"envPrefix"` | string | `"THANE_"` | `"SHOP_"` | Environment variables with this prefix are built in |

A value of `"define"` is code, so a text needs quotes of its own inside the JSON string. `"define"` has no flag. Everything built in this way can be read by anyone who opens the app, so no key or password belongs here. How to declare the types is in [environment variables](/docs/recipes/environment-variables).

## Lint severities {#lint}

`"lint"` takes the code of a rule and one of three words. `"off"` leaves the rule out, `"warning"` shows it and lets the build pass, and `"error"` stops the build.

```json title="thane.config.json"
{
  "lint": {
    "THANE411": "off",
    "THANE423": "warning",
    "THANE424": "error"
  }
}
```

A typical use is an app that moves to a new version of Thane: a rule that finds forty places can be a warning while you work through them.

| Codes | Can they be set? |
| --- | --- |
| `THANE400`, `THANE403` to `THANE405`, `THANE408`, `THANE409`, `THANE411` to `THANE415`, `THANE417` to `THANE424`, `THANE427` to `THANE438` | Yes |
| `THANE006` to `THANE018`, `THANE200` to `THANE203`, `THANE425`, `THANE426` | No. They mean that the code cannot be compiled correctly, and naming one here stops the command |

`THANE404` is in both groups. For a ternary, an `&&` or a `.map()` of templates it is always an error, because no code can be made of them. Its other cases follow the setting.

Rules start as errors, except `THANE411`, `THANE424`, `THANE429` and part of `THANE438`, which start as warnings. There is no comment that turns a rule off for one line. Each rule is explained under [error codes](/errors).

## Options that exist only as a flag {#only-flags}

`--config`, `--json`, `--verbose` and `--quiet` cannot be set in the file. `"lint"`, `"define"` and `"commands"` are the other way round: they have no flag.

There is no `target` option. A build keeps the JavaScript you wrote and rewrites none of it for older browsers. Which browsers that means is in [browser support](/docs/reference/browser-support).
