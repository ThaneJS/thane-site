# Open questions

The spec asks the owner twelve questions. The site needed an answer to each to be built, so each has a default. This page
says what the default is and where to change it.

## To answer before the site goes live

| Question | What the site does now | Where to change it |
| --- | --- | --- |
| **Domain** | `https://thane.example`, which leads nowhere. A build without `SITE_URL` is refused unless it is a draft | `SITE_URL` at build time |
| **Headlines** | Those that the data supports: see "Headlines the data supports today" in the spec. Frameworks are named in charts and tables | `content/pages/index.md`, `content/data/` |
| **Top pages** | Nobody but their writers has read them | `content/pages/` |

## With a default that can stay

| Question | Default | Why |
| --- | --- | --- |
| **Compiler in the browser** | It runs there. The compiler's own source is built for a web worker, with the WebAssembly build of TypeScript for the type check. No service is needed | See [DECISIONS.md](DECISIONS.md) |
| **Dependencies** | The list in [DEPENDENCIES.md](DEPENDENCIES.md) | Nothing third-party is loaded outside the editor and the playground |
| **Editor** | CodeMirror 6 | See [DECISIONS.md](DECISIONS.md) |
| **Frameworks to compare** | React, Vue, Svelte, Solid, Angular and Ripple, one page each | The six that the spec reviewed |
| **Hosting** | Cloudflare Pages | It has headers, redirects, and a function that can read `Accept` |
| **Usage numbers** | None. No script and no counter | The site says that it loads nothing from elsewhere |
| **AI crawlers** | All allowed, in `robots.txt` | The spec proposed it |
| **Spelling** | British in the text. Code keeps its own | The spec, and most of Thane's docs |
| **Licence of the docs** | The repository is MIT. The text has no licence of its own yet. Proposed: CC BY 4.0 for the text and MIT for all code in it | Yours to choose |

## Changes the framework could make for the site

- The compiler prints addresses of files in the repository. Once the domain is chosen, the `docs:` line of a diagnostic can
  lead to `/errors/<code>`.
- The addresses `/docs/lint-rules`, `/docs/cli` and the like redirect to where that text is now, so links can be moved one
  by one.
