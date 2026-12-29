# The scripts

What is in this folder, in what order it runs, and why it is there. None of it reaches a visitor: it makes, checks and
serves `dist/`.

## Why a site needs a build of its own

Thane builds the app: the header, the search, the playground. The site is more than that app. It has over 800 pages that
come from Markdown, and each needs its own HTML file, title, preview picture, Markdown version and place in the search.
Every example on them has to compile with the real compiler. That is what these scripts add around `thane build`.

## What you run

| File | Command | What it does |
| --- | --- | --- |
| `dev.ts` | `bun run dev` | The site while you write. It runs Thane's dev server, and makes a page again when you save its text or its example |
| `check.ts` | `bun run check` | Checks what was **written**, without a build. Does every example compile, or fail with the error its page promises? Does every link lead somewhere? Is every figure in `content/data/`? Does every export of Thane have a page? Are the version and the hash for a security policy, which pages print, those of the installed Thane? |
| `build.ts` | `bun run build` | Makes `dist/`, in the steps below |
| `gates.ts` | `bun run gates` | Checks what was **built**, the last thing before a deploy. See below |
| `serve.ts` | `bun run serve` | Serves `dist/` on your machine as the host will, with its headers and redirects. The browser tests run against it |
| `share.ts` | `bun run share` | Puts `dist/` at `https://share.thanejs.dev` while it runs, so that you can send a link to yourself and see its card in the app itself. The pages name that address as their own, as some apps follow the one a page names |
| `external-links.ts` | `bun run links` | Follows the links to other sites. It runs weekly on GitHub, as other sites change on their own |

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

## What a build does

`build.ts` goes through these steps. The files are in `lib/`.

1. **Read the content.** `site.ts` brings everything together. `content.ts` reads the pages, `examples.ts` compiles the
   examples, `apps.ts` builds the store apps, `tutorial.ts` reads the lessons, `data.ts` the figures, and `api.ts` the
   exports of Thane from its type declarations.
2. **Add the pages that nobody writes by hand.** They are in `lib/generators/`: a page for each error code, each group of
   rules, each example and each chart, the release notes, and the lists that other pages show.
3. **Turn Markdown into pages.** `markdown.ts` does the text, and `directives.ts` the lines that start with `::`, such as
   `::live counter`. `highlight.ts` colours the code with the editor's own reader, `windows.ts` makes the code windows, and `prose.ts` checks the
   writing.
4. **Write the files beside the pages.** They are in `lib/output/`:

   | File | What it writes |
   | --- | --- |
   | `assets.ts` | Styles, fonts, icons, the web manifest, the scripts of the examples |
   | `endpoints.ts` | What programs read: `llms.txt`, the Markdown of each page, `api.json`, `errors.json`, the sitemap, the feed |
   | `search-index.ts` | The index of the search |
   | `playground.ts` | The compiler, TypeScript and the preview page of the playground |
   | `public.ts` | Calls the four above |

5. **Build the app and open every page.** `thane-build.ts` runs `thane build`. `open-pages.ts` opens each page in a
   browser and saves what it shows, so the text is in the HTML without a script. It uses the small browser of Playwright
   where `bun run playwright install --only-shell chromium` has installed it, and else Chrome, which takes longer. `heads.ts` writes its title, description
   and structured data, `social-images.ts` takes its preview picture, and `scripts.ts` finds which scripts it needs.
6. **Write the rules for the host.** `host-files.ts` writes `_headers` and `_redirects`, which the host applies:
   the security policy, how long a browser keeps a file, and old addresses. `host-rules.ts` reads the two for `serve.ts`.

The rest of `lib/` is small help for these: `paths.ts` (folders, the cache, the installed Thane), `compiled.ts` (the
compiled output that some pages show), `diff.ts`, `icons.ts`, and `repo-docs.ts` (text from Thane's own docs).

A build keeps its results in `.build/cache/`, by the hash of what they were made from. The first one takes a few minutes,
and the next ones make only what changed. GitHub keeps the folder from one run to the next.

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

The scripts run in Bun and the app runs in a browser, so each has its own list of types. This one also covers `tests/` and
`src/playground/`.
