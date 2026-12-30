# The scripts

What is in this folder, and why it is there. None of it reaches a visitor.

The site is an ordinary Thane app. `thane build --prod --prerender` makes its pages from the Markdown in `content/`, the
components in `src/app/` and the build file `src/build.ts`. It writes the Markdown copies, `llms.txt`, the feed and the
sitemap too. What is here is what this site asks for on top of that.

## What you run

| File | Command | What it does |
| --- | --- | --- |
| `after-build/index.ts` | `bun run build` | Adds to `dist/` what Thane does not make. See below |
| `check.ts` | `bun run check` | Checks what was **written**, after `thane check` has looked at the code, the links and the components. Is the prose as [AUTHORING.md](../project/AUTHORING.md) asks? Does every export of Thane have a page and a running example? Are the version, and the hash for a security policy, those of the installed Thane? |
| `gates.ts` | `bun run gates` | Checks what was **built**, the last thing before a deploy. See below |
| `serve.ts` | `bun run serve` | Serves `dist/` on your machine as the host will, with its headers and redirects. The browser tests run against it |
| `share.ts` | `bun run share` | Puts `dist/` at `https://share.thanejs.dev` while it runs, so that you can send a link to yourself and see its card in the app itself. The pages name that address as their own, as some apps follow the one a page names |
| `external-links.ts` | `bun run links` | Follows the links to other sites. It runs weekly on GitHub, as other sites change on their own |

### After the build

| File | What it adds to `dist/` |
| --- | --- |
| `preview-images.ts` | The picture of a shared link for each page, taken in a browser. One that was taken before is kept |
| `host-files.ts` | `_headers` and `_redirects`, which the host applies: the security policy, how long a browser keeps a file, old addresses |
| `host-rules.ts` | Nothing: it reads those two files for `serve.ts` |
| `scripts.ts` | Nothing: it finds which scripts a page loads, for the security policy |
| `index.ts` | Runs these, and writes `404.html` and the two larger files for agents, `llms-medium.txt` and `llms-full.txt` |

### `check` and `gates`

Both look for mistakes, at two different moments. `check` reads `content/` and takes seconds, so you run it while you
write. `gates` reads the finished files in `dist/`, and finds what only shows there:

- a page without a title, a description, a preview picture or its text in the HTML
- a link or an anchor that leads nowhere
- a page that has become heavier than `project/budgets.json` allows
- a file or a rule that is over a limit of the host
- a path of the machine it was built on, or something that looks like a key
- a word from `project/private-words.txt`: a list of what must never be on the site. Git ignores the file, so it is only on
  your machine, and without it this check is skipped

It is a gate in the plain sense: nothing goes out while it is closed. GitHub runs it on every change.

## What `src/build.ts` does

It is not in this folder, and most of what is special about this site is there. `thane dev` and `thane build` run it, and
the files beside it in `src/build/` do the work:

- **`site.ts`** brings everything together: the pages (`content.ts`), the examples, each compiled and checked by Thane
  (`examples.ts`), the store apps (`apps.ts`), the lessons (`tutorial.ts`), the figures (`data.ts`) and the exports of
  Thane, from its type declarations (`api.ts`).
- **`generators/`** makes the pages that nobody writes by hand: one for each error code, each group of rules, each example
  and each chart, and the release notes.
- **`texts.ts`** gives Thane each page as Markdown. `tags.ts` fills in the short tags, such as `<Example id="counter" />`,
  and `windows.ts` makes the code windows of them.
- **`files.ts`** makes the other files: styles, the scripts of the examples, `api.json` and `errors.json`, the index of the
  search (`search.ts`) and the compiler of the playground (`playground.ts`).

What was made is kept in `.cache/cache/`, by the hash of what it was made from. The first build takes a few minutes, and
the next ones make only what changed. GitHub keeps the folder from one run to the next.

## What you run once in a while

| File | When |
| --- | --- |
| `refresh/thane.ts`, `refresh/agent-benchmark.ts`, `refresh/build-checks.ts` | After a new Thane is installed: `bun run refresh:thane` |
| `refresh/js-framework-benchmark.ts` | When js-framework-benchmark publishes a new run |
| `make-icons.ts` | When the logo changes: it makes the favicon and the icons for phones from the SVG |
| `make-app-pictures.ts` | When an example app looks different: the pictures on `/examples` |
| `make-preview-images.ts` | When a product of the advanced store changes: the pictures of its shared links |
| `coverage-lines.ts` | When the advanced store changes: the table of which line shows which feature |

## `tsconfig.json`

The scripts and `src/build/` run in Bun and the app runs in a browser, so each has its own list of types. This one also
covers `tests/` and `src/playground/`.
