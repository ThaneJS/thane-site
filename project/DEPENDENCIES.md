# Dependencies

What the site uses that it does not own, why, and what it would take to do without it.

## In the browser, on every page

Nothing but Thane. No UI kit, no chart library, no analytics, and nothing from another address.

The two typefaces are served by the site, cut down to the characters it uses:

| Font | Licence | Used for |
| --- | --- | --- |
| Archivo, variable | SIL OFL 1.1 | Headings, numbers and text |
| Geist Mono, variable | SIL OFL 1.1 | Code |

Their files are in `src/static/fonts/`, each with its licence.

## In the browser, when a visitor edits

Loaded by the playground, by a tutorial step, and by an example whose "Edit" is pressed. Never before.

| Package | Why | Without it |
| --- | --- | --- |
| `typescript-6` | TypeScript 6.0.3, the last version in JavaScript, cut down to its parser, checker and printer. Thane's compiler asks it for types, and the editor for completions. It gets no new versions, so there are none to follow | No type check in the browser: see [DECISIONS.md](DECISIONS.md) |
| `prettier` (standalone) | "Format", with the settings of a new Thane project. Only the parts for the open file's language are loaded | The button goes |

The code editor is the site's own, in `src/app/editor/`.

## When the site is built and tested

| Package | Why | Without it |
| --- | --- | --- |
| `typescript` | Checks types, and reads the exports for the reference | Thane needs it as well |
| `prettier` | One format for code and examples | Habit |
| `@playwright/test` | Opens every page once to write its HTML, draws the preview images, and runs the browser tests | Thane's own prerendering opens a browser too. The tests need one |
| `axe-core` | The accessibility tests. They run its one file in the page | Reading each page by hand |
| `@types/bun` | The types of Bun, for the scripts | Scripts without a type check |

Markdown is read by Bun (`Bun.markdown`), and code is coloured by `src/app/editor/services/Highlight.ts`, which the editor uses
too.

## Rules

- Versions are exact. `bun.lock` is in the repository.
- A new package needs a line here, and a reason that is not "it was quicker".
- `bun run gates` fails when a page that is not the playground, a lesson or an example being edited loads more script than
  `budgets.json` allows, or when the playground's compiler is over its own budget there.
