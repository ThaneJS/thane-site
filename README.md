<img src="src/static/logo.svg" alt="" width="96" height="96">

# The Thane website

The home page, the docs, the tutorial, the examples, the playground and the benchmark pages of
[Thane](https://github.com/thanejs/thane), as one Thane app that builds to static files.

```sh
bun install        # needs Bun 1.5.0, and Chrome, Edge or Chromium for a build
bun run dev        # the site on http://localhost:4200, made again as you write
```

## Where things are

| Folder | What is in it |
| --- | --- |
| `content/pages/` | The pages, as Markdown. `content/pages/docs/guide/signals.md` is `/docs/guide/signals` |
| `content/examples/` | `snippets/` has the examples in the pages, each compiled and checked. `apps/` has the two store apps, and the React twin of one |
| `content/tutorial/` | The steps of Learn: a task, the files to start from, and the answer |
| `content/data/` | Every figure on the site, with its source, its date and how it was measured |
| `content/thane/` | Thane's own changelog, error codes and rules, which some pages are made from. A script fetches them |
| `src/app/` | The app: layout, search, code windows, charts, the tutorial and the pages of the playground |
| `src/playground/` | What runs beside the app in the playground: the compiler in a web worker, the editor, and the frame of the preview |
| `src/styles/`, `src/static/` | The site's CSS, and the files that are copied as they are: the logo, the icons, the pictures |
| `scripts/` | The build, the checks and the development server. [scripts/README.md](scripts/README.md) explains each |
| `functions/` | The part that runs on the host: Markdown for whoever asks for it |
| `tests/` | `unit`, `built` (over `dist/`), `e2e` (three browsers), `looks` (pictures) and `apps` (the stores) |
| `project/` | How to write a page, the decisions, the dependencies and what is open |

[project/AUTHORING.md](project/AUTHORING.md) says how a page and an example are made.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Serves the site and rebuilds what you change |
| `bun run check [path]` | Compiles the examples, and checks links, prose, figures and structure |
| `bun run typecheck` | Checks the types of the app, the scripts, the tests and the playground |
| `bun run test` | The unit tests |
| `bun run build` | Builds the site into `dist/`. Needs `SITE_URL`. With `--draft` it does without |
| `bun run gates` | Checks what was built: head tags, images, links, sizes, text without scripts |
| `bun run test:built` | Tests over `dist/`: what the search finds, and that every example builds in the playground |
| `bun run test:e2e` | The browser tests, against `dist/`. `--project=chrome` runs one browser |
| `bun run test:looks` | How a page of each kind looks, beside the last time |
| `bun run test:apps` | The browser tests of the store apps |
| `bun run links` | Follows every link to another site |
| `bun run serve` | Serves `dist/` with the headers and redirects of the host |
| `bun run format` | Prettier |
| `bun run refresh:thane` | Fetches the texts of the installed Thane, and counts its rules and codes again |

## The Thane it documents

Thane comes from npm, in the version that `package.json` names. The site is built with it, the examples are compiled by it,
and the reference and the CLI pages are read from the package. The package does not hold Thane's changelog, error codes
and rules, so `content/thane/` has them. To move to a newer Thane:

```sh
bun add --exact thane@0.4.0
bun run refresh:thane
bun run check          # names every page and example that the new version no longer agrees with
```

## Deploying

The site is a folder of files. It is set up for Cloudflare Pages: the build command is `bun run build`, the folder is
`dist`, and `functions/` is picked up from the root. Two variables:

| Variable | What it is |
| --- | --- |
| `SITE_URL` | The address of the site, such as `https://example.com`. Canonical links, preview images and feeds need it |
| `PREVIEW_ORIGIN` | Optional. A second origin for the playground's previews. Without one they run in a frame with an origin of its own |

Cloudflare Pages does not apply `_headers` and `_redirects` to what a function answers. The function therefore applies
them itself, from `dist/_host.json`, which the build writes from the same rules. `bun run serve` runs that function too.

Another host works if it can set headers from `dist/_headers` and redirects from `dist/_redirects`. Without the function,
`.md` addresses still work, and only the `Accept: text/markdown` header is not answered.

## Licence

The code is [MIT](LICENSE). The fonts have the SIL Open Font License. What covers the text of the docs is
[still open](project/OPEN-QUESTIONS.md).
