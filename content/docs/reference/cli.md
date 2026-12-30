---
title: The command line
description: The commands of the thane tool, with every flag, its default and the config key that sets it.
order: 20
checked: 2026-12-27
keywords: [thane dev, thane build, thane serve, thane check, thane init, thane generate, flags, port, host, prod]
related:
  - /docs/reference/configuration
  - /docs/guide/building
  - /docs/guide/prerendering
  - /docs/recipes/run-checks-in-ci
  - /docs/project/troubleshooting
---

`thane` is one program with seven commands. It runs on Bun, and a project made by `thane init` has scripts for the four that you use every day:

```pm
run dev
run build
run serve
run check
```

| Command | What it does |
| --- | --- |
| [`thane dev`](#dev) | Builds, serves, and updates the open pages as you save |
| [`thane build`](#build) | Writes the app into the output folder |
| [`thane serve`](#serve) | Builds, then serves the output folder as a host would |
| [`thane check`](#check) | Reports everything a build would, and writes nothing |
| [`thane types`](#types) | Generates the hidden type files of routes and stylesheets |
| [`thane init`](#init) | Creates a project |
| [`thane generate component`](#generate) | Creates a component and its stylesheet |

Without a command, `thane` runs `build`. An unknown command prints a warning and does the same, so `thane biuld` builds. Flags are read after the [config file](/docs/reference/configuration), and win over it.

## thane dev {#dev}

Builds in watch mode and serves the result at `http://localhost:4200`. It is always a development build: names stay readable, source maps are on and `console` calls stay in.

```sh
thane dev
thane dev --port 3000 --open
thane dev --host 0.0.0.0
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--port <number>` | `4200` | The port. Digits only |
| `--host <address>` | `localhost` | The address it listens on. `0.0.0.0`, or `--host` alone, opens it to other devices on the network |
| `--open`, `--no-open` | off | Opens a browser when the server starts |

It takes the [flags of every build](#build-flags) too. `--prod` is an error here, which names `thane serve --prod`. A `prod` or `prerender` in the config file is left aside.

A changed component is swapped in place, with its props and its signals. A change that reaches the entry file, `index.html`, a JSON file or an asset reloads the page. What survives an update and what does not is in [hot updates](/docs/recipes/hot-updates).

Packages are looked at once a second, so `bun add`, `bun update` or an edit to a package's file starts a build too. A page that stays open through many updates can still open its lazy pages: the files of the build it came from are kept in `.thane/dev` for it. A page that missed an update, because the computer slept or `thane dev` was started again, reloads when it is back.

Errors in the browser are printed in the terminal as well: `console.error`, uncaught errors and unhandled rejections, each with its location.

When the port is taken, the command asks for another one. Without a terminal to ask in, it prints `Port 4200 is already in use.` and exits with status 1.

<details>
<summary>Which names the server answers to</summary>

The server answers a request that names it as `localhost`, as a name under it such as `app.localhost`, by an IP address, or by the name that `--host` gives. On every interface it answers to the machine's own name too. Any other name gets a `403`. `thane serve` checks the name in the same way.

</details>

## thane build {#build}

Compiles the app into `./dist`. Without `--prod` that is a development build. The one to publish is:

```sh
thane build --prod
thane build --prod --gzip --analyze
thane build --prod --prerender
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--prod`, `-p` | off | Minifies scripts, templates and selectors, drops `console` and `debugger`, and leaves out source maps |
| `--prerender` | off | With `--prod`: writes each page with the content the app shows on it. More: [prerendering](/docs/guide/prerendering) |
| `--gzip` | off | Writes a `.gz` and a `.br` file beside each text file of the output |
| `--analyze`, `--no-analyze` | off | Writes the bundler's metafile to `.thane/metafile.json`. More: [bundle analysis](/docs/recipes/analyse-the-bundle) |

The type check runs first, then the lint rules and the compiler. An error in any of them prints the diagnostics, writes no bundle and exits with status 1.

### Flags of every build {#build-flags}

`thane dev`, `thane build` and `thane serve` take these:

| Flag | Default | What it does |
| --- | --- | --- |
| `--entry <path>` | `./src/main.ts` | The file the app starts from |
| `--html <path>` | `./index.html` | The page the app is put in |
| `--out <folder>` | `./dist` | Where the build goes |
| `--assets <folder>` | `./src/assets` | Copied to `assets` in the output |
| `--public <folder>` | `./public` | Copied to the root of the output: `robots.txt`, `favicon.ico`. There is none by default when `--assets` is `./public` |
| `--config <path>` | `./thane.config.json` | The config file. A `thane.config.jsonc` is found too |
| `--base <path>` | `/` | Where the app is served from: a path that starts with `/`, or an `http(s)` address. More: [base paths](/docs/recipes/base-path) |
| `--sourcemap`, `--no-sourcemap` | on, off with `--prod` | Source maps |
| `--splitting`, `--no-splitting` | on | A chunk for each lazy page and each `import()` |
| `--hash-file-names`, `--no-hash-file-names` | on | A content hash in the names of entry files. A chunk always has one |
| `--drop-console`, `--no-drop-console` | on | Strips `console` calls, in a production build only |
| `--drop-debugger`, `--no-drop-debugger` | on | Strips `debugger`, in a production build only |
| `--strict-type-check`, `--no-strict-type-check` | on | A type error stops the build. Off, it is printed as a warning |
| `--empty-out-dir`, `--no-empty-out-dir` | on | Empties the output folder before the build |
| `--env-prefix <prefix>` | `THANE_` | Environment variables whose names start with it are built in. More: [environment variables](/docs/recipes/environment-variables) |
| `--legal-comments <mode>` | `none` | Licence comments of packages: `none`, `eof`, `linked` or `external` |

> [!WARNING]
> **A build empties its output folder.**
>
> Everything in `--out` is removed before the build. A folder that holds the project, an entry file, the assets or your home folder is refused, with an error that says so. A folder outside the project, or one that is a link, is built into and left as it is, unless `--empty-out-dir` stands on the command line.

## thane serve {#serve}

Builds, serves the output folder, and builds again when a source file changes. Unlike `thane dev` it takes `--prod`, so it is the way to look at the production build on your own machine:

```sh
thane serve --prod
thane serve --prod --prerender
thane serve --prod --port 8080 --host 0.0.0.0
```

The flags are those of [`thane build`](#build) and [`thane dev`](#dev) together, with the same defaults. Where something else picks the port, as a tool that runs `npm start` may do, the script passes it on: `thane serve --prod --port $PORT`.

An address without a file is answered with `index.html`, as a host with a [fallback page](/docs/recipes/fallback-pages) does. That goes for one with a dot in it too, such as `/users/jane.doe`, when a browser opens it as a page. A script, an image or a `fetch()` that asks for a missing file gets a `404`.

From a production build, files whose name holds a hash are sent with `Cache-Control: public, max-age=31536000, immutable`, and every other one with `no-cache`. When a build fails, the last one that succeeded stays up.

## thane check {#check}

Type errors, [lint rules](/errors) and the compiler's errors, all in one run and without a build. It exits with status 1 when it finds an error, and with 0 otherwise.

```sh
thane check
thane check --json
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--json` | off | One JSON object on a line for each diagnostic, and nothing else |
| `--entry <path>` | `./src/main.ts` | The file to start from. A project with two entries runs the check once for each |

It reads the config file for `"entry"`, `"html"`, `"define"`, `"envPrefix"` and `"lint"`. Each diagnostic has four parts: where it is, what is wrong, what to write instead, and the page that documents it:

```text
src/pages/Cart.ts:9:20 - error THANE417: `double` was read once from `count()` in setup and will not update.
  fix: Read `count() * 2` in the template, make `double` a `computed`, or `untrack()` the read if once is meant.
  docs: https://github.com/thanejs/thane/blob/master/docs/lint-rules.md#thane417
Check failed with 1 error.
```

A check without errors ends with `Check passed.`, after a line that counts the warnings if there are any. The type check covers every file that `tsconfig.json` includes. The lint rules and the compiler cover the files that the entry imports, as a build does.

Two things surprise people. A type error always fails the check, whatever `--no-strict-type-check` says: that flag is for builds. And a check needs the packages to be installed first, or its only findings are missing modules.

The keys of the JSON are in [the check loop](/docs/agents/the-check-loop#json), and a workflow file is in [run checks in CI](/docs/recipes/run-checks-in-ci).

## thane types {#types}

Writes the hidden type files without a build: `.thane/types/client.d.ts`, which lets TypeScript accept `.css` imports, and the types of your routes in `.thane/types/router/`. It has no flags of its own.

```sh
thane types
```

`dev`, `build`, `serve` and `check` all do this first. Run it by hand when an editor or another tool needs the types before any of them has run, as in a fresh clone. More: [typed routes](/docs/recipes/typed-routes).

## thane init {#init}

Creates a project in a folder, or in the current one when you name none.

```sh
thane init tea-shop
```

It writes nine files: `package.json`, `tsconfig.json`, `.gitignore`, `index.html`, `src/main.ts`, a component with its stylesheet and its store in `src/app/`, and `AGENTS.md`, the guide that a coding agent reads. When one of these exists already, the command stops and writes none. It has no flags. What each file is for is in [project layout](/docs/start/project-layout).

Before Thane is installed anywhere, run it from the registry:

```pm
dlx thane init tea-shop
```

## thane generate component {#generate}

Creates a component and its stylesheet, in a `components` folder.

```sh
thane generate component UserCard
thane generate component src/app/UserCard
```

The first line writes `components/UserCard.ts` and `components/UserCard.css` under the folder you are in, the second the same two under `src/app`. A path that names the `components` folder itself gives the same files. The name is written as the component is exported, and `user-card` is refused. Nothing is written over, and there are no flags. `component` is the only thing it generates.

Before 0.5.0 the name was `user-card`, and the files were `user-card/user-card.component.ts` and `.css`.

## Flags of every command {#general-flags}

| Flag | What it does |
| --- | --- |
| `--help`, `-h` | Prints the help and exits |
| `--version`, `-v` | Prints the version, and the Bun it is for: `thane v0.5.0 (for Bun 1.5.0)` |
| `--verbose`, `-V` | Prints more of what the build does |
| `--quiet`, `-q` | Prints errors only |

## How flags are read {#how-flags-are-read}

- **A flag that takes a value** reads the next word. When that word is missing or starts with `-`, the flag stands for a fallback. That is what a bare flag means: `--host` is `0.0.0.0`, `--port` is `4200`, `--base` is `/`, `--env-prefix` is `THANE_` and `--legal-comments` is `none`. The flags for paths have no fallback and stop with an error.
- **The last one counts** when a flag is written twice, or together with its opposite.
- **An unknown flag is a warning**, and the command runs without it. Look for that line when a flag seems to do nothing.
- **Colours** are left out when the output is not a terminal or `NO_COLOR` is set, and forced with `FORCE_COLOR=1`.

Build-time constants (`"define"`) and the severity of lint rules (`"lint"`) have no flag: they live in the [config file](/docs/reference/configuration).

## The Bun it needs {#bun}

Each release of Thane is for one exact version of Bun, because Bun parses, bundles and minifies what the compiler writes. On any other version, older or newer, `thane check`, `build`, `dev` and `serve` stop and print how to install the right one. A machine that has only Node and npm gets Bun as a package of the project:

```pm
add-dev bun@1.5.0
```

Why it is that strict is in [design decisions](/docs/concepts/design-decisions#one-bun).

## The help text {#help}

What `thane --help` prints:

<CliHelp />
