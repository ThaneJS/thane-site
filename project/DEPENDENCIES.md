# Dependencies

What the site uses that it does not own, why, and what it would take to do without it.

## In the browser, on every page

Nothing but Thane. No UI kit, no chart library, no analytics, and nothing from another address.

The two typefaces are served by the site, cut down to the characters it uses:

| Font | Licence | Used for |
| --- | --- | --- |
| Archivo, variable | SIL OFL 1.1 | Headings, numbers and text |
| Geist Mono, variable | SIL OFL 1.1 | Code |

## In the browser, when a visitor edits

Loaded by the playground, by a tutorial step, and by an example whose "Edit" is pressed. Never before.

| Package | Why | Without it |
| --- | --- | --- |
| `@codemirror/*`, `@lezer/*` | The code editor: selection, undo, completion, search, screen readers and phones | A text area. It is what a visitor has until the editor is there, and what stays if it fails |
| `@typescript/typescript-wasip1-wasm` | TypeScript 7 as WebAssembly. Thane's compiler asks it for types, and the editor for completions | A compile service, which would get what visitors type |
| `prettier` (standalone) | "Format", with the settings of a new Thane project | The button goes |

## When the site is built

| Package | Why | Without it |
| --- | --- | --- |
| `marked` | Reads Markdown | About 600 lines of our own, for the parts of Markdown that the pages use |
| `shiki` | Colours code. The output is HTML, and no script is needed for it | The editor's highlighter, run at build time |
| `typescript` | Checks types, and reads the exports for the reference | Thane needs it as well |
| `prettier` | One format for code and examples | Habit |
| `@playwright/test` | Opens every page once to write its HTML, draws the preview images, and runs the browser tests | Thane's own prerendering opens a browser too. The tests need one |
| `@axe-core/playwright` | The accessibility tests | Reading each page by hand |
| `@fontsource-variable/*` | Where the fonts come from | The font files in the repository |

## Rules

- Versions are exact. `bun.lock` is in the repository.
- A new package needs a line here, and a reason that is not "it was quicker".
- `bun run gates` fails when a page that is not the playground, a lesson or an example being edited loads more script than
  `budgets.json` allows.
