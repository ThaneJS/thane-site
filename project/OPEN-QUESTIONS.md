# Open questions

The spec asks the owner twelve questions. The site needed an answer to each to be built, so each has a default. This page
says what the default is and where to change it.

## To answer before the site goes live

| Question | What the site does now | Where to change it |
| --- | --- | --- |
| **Headlines** | Those that the data supports: see "Headlines the data supports today" in the spec. Frameworks are named in charts and tables | `content/pages/index.md`, `content/data/` |
| **Top pages** | Nobody but their writers has read them | `content/pages/` |

## With a default that can stay

| Question | Default | Why |
| --- | --- | --- |
| **Compiler in the browser** | It runs there. The compiler's own source is built for a web worker, with TypeScript 6 in JavaScript for the type check. No service is needed | See [DECISIONS.md](DECISIONS.md) |
| **Dependencies** | The list in [DEPENDENCIES.md](DEPENDENCIES.md) | Nothing third-party is loaded outside the playground, and there only TypeScript and Prettier |
| **Editor** | A component of the site, `src/app/editor/` | See [DECISIONS.md](DECISIONS.md) |
| **Frameworks to compare** | React, Vue, Svelte, Solid, Angular and Ripple, one page each | The six that the spec reviewed |
| **Usage numbers** | None. No script and no counter | The site says that it loads nothing from elsewhere |
| **AI crawlers** | All allowed, in `robots.txt` | The spec proposed it |
| **Spelling** | British in the text. Code keeps its own | The spec, and most of Thane's docs |

## Changes the framework could make for the site

- The compiler prints addresses of files in the repository. Once the site is live, the `docs:` line of a diagnostic can lead
  to `https://thanejs.dev/errors/<code>`.
- The addresses `/docs/lint-rules`, `/docs/cli` and the like redirect to where that text is now, so links can be moved one
  by one.
