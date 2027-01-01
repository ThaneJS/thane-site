# Writing for the site

How a page and an example are made, and what they are held to. `bun run check <path>` tells you whether yours is right.

## Where things are

| What | Where |
| --- | --- |
| A page | `content/<address>.md`: `content/docs/guide/signals.md` is `/docs/guide/signals` |
| An example | `data/examples/snippets/<id>/`, with an `example.json` and its files |
| The words of an error page | `data/errors.json` |
| The glossary | `data/glossary.json` |
| Figures, charts and stat tiles | `data/figures/*.json` |
| Thane itself, in the version the site documents | `node_modules/thane/`: its `AGENTS.md`, and the types in `dist/runtime/` |

What Thane does is decided by its repository. Read `node_modules/thane/AGENTS.md` before you write any Thane code, and
the file of [its docs](https://github.com/thanejs/thane/tree/0.7.0/docs) that covers your page before you write its text. Where Thane's docs already have good
wording for something, keep it.

## A page

```markdown
---
title: Debounce an input
heading: Debounce an input in Thane
description: Wait until the typing stops before you search. One timer and one signal do it.
group: Events
order: 420
status: pattern
since: 0.2.0
checked: 2026-12-26
comingFrom:
  react: "A `useDebounce` hook, or `useDeferredValue`."
  vue: "A `watch` with a timer, or `useDebounceFn` from VueUse."
do:
  - Clear the timer when the component leaves.
dont:
  - Copy a signal into another one with an effect.
related: [/docs/guide/events, /docs/guide/effects]
---

First paragraph.

<Example id="debounce-an-input" />

## The timer {#the-timer}
```

- **`title`** is unique and has 52 characters at most. **`heading`** is the `<h1>` when it should say more. It is for
  recipes: "Debounce an input in Thane".
- **`description`** is one or two sentences of at most 155 characters, unique, and ends with a full stop. It is the
  summary under the title, the meta description and the line in `llms.txt`.
- **`group`** is the heading in the sidebar, and **`order`** the place in the section. The page list you were given
  has both.
- **`status`** is `built-in`, `pattern` (Thane has no feature of its own, and this is the way) or `not-supported`
  (say so plainly, give the closest thing, link the limitation). Guides and recipes have one.
- **`since`** is the version that brought it: `data/thane/CHANGELOG.md` has it under "Added".
- **`checked`** is the day you checked the page against Thane.
- **`comingFrom`** names the same idea in each of `react`, `vue`, `svelte`, `solid`, `angular`, one sentence each, with
  the names of the API. The search makes its synonyms of the names in backticks, so give the real ones
  (`useState`, `ref`, `$state`, `createSignal`, `v-if`, `*ngFor`, `@for`). Every guide and recipe has it.
- **`do`** and **`dont`** are for guides: three to six lines each, of what a coding agent or a person coming from
  another framework gets wrong.
- **`related`** is two to five paths of pages in the page list.

### The parts of a page, in order

| Kind | Parts |
| --- | --- |
| Guide | What this is for, in one paragraph. A live example. The idea in steps, each with an example. `## Common mistakes {#common-mistakes}`, with an error example or two. `## Limits {#limits}`. |
| Recipe | The goal, in one or two sentences. The finished result running. `## How it works {#how-it-works}`, in steps. `## Variations {#variations}`. `## Pitfalls {#pitfalls}`. `## Accessibility {#accessibility}`, when it has a part on screen. |
| API reference | `<Signature of="name" />`. One paragraph. `## Parameters {#parameters}` and `## Returns {#returns}`, as tables or a line. `## Example {#example}`. `## Usage {#usage}`, two to four real scenarios as `###`. `## Caveats {#caveats}`. `## Common mistakes {#common-mistakes}`, with their codes. |
| Explanation | The question. The short answer. The reasoning. Trade-offs, and what was given up. |
| Migration | A table of their terms and Thane's. The same component in both (an `<Example>` of a comparison). What works differently. What has no equivalent. A checklist for a real app. |

### Tags

A page is a text of Thane, so everything of [Texts in Markdown](https://thanejs.dev/docs/guide/markdown) works in it, and any
component of the app can stand in it. These short tags are filled in by the build (`src/build/tags.ts`). Each is a line of its
own, with a blank line before and after.

| Line | What it puts there |
| --- | --- |
| `<Example id="…" />` | An example of `data/examples/snippets/`, as what it is: one that runs, one the build refuses with what it prints, a change, or a comparison. `codeOnly` shows its files alone, and `wrapped` wraps its long lines from the start |
| `<Compiled id="…" />` | A component beside what the build makes of it |
| `<Signature of="signal" />` | The signature of an export, and the link to its source |
| `<Chart id="…" />`, `<Stat id="…" />` | A chart or a figure of `data/figures/` |
| `<CopyPrompt what="…" details="…" />` | A prompt for a coding agent, with a copy button |
| `<FromDocs file="…" section="…" />` | A section of Thane's own docs |

A note is Markdown: a quote that starts with `> [!NOTE]` or `> [!WARNING]`. Rarely.

`{app-size/counter.react}` in text puts in the figure of that record. Never type a measured number.

### Code in fences

- `sh` for commands that are the same everywhere, and `pm` for commands of a package manager. In `pm` write `install`,
  `add thane`, `add-dev bun@1.5.0`, `run dev`, `dlx thane init my-app`, `exec thane check`, and the page has it for Bun,
  npm, pnpm and Yarn.
- `json`, `html`, `css`, `text`, `diff` and `nginx` are for files that are not run. `title="name"` gives the title:
  ```` ```json title="package.json" ````.
- `ts` code is an example, so that it is compiled. A fence with `ts` needs `unchecked="the reason"`, and the reason has
  to be a good one: a type that cannot stand alone, code for another tool. The target is none.

## An example

`data/examples/snippets/<id>/example.json` and the files beside it:

```json
{
  "title": "A search that waits for the typing to stop",
  "summary": "One timer, cleared by each key, and a list that follows the settled text.",
  "height": 180
}
```

| Folder holds | It is |
| --- | --- |
| `components/Name.ts` | A live example. The last exported component of the first file is mounted; `component` names another |
| `before/` and `after/`, with `code` in the JSON | An error: `before/` has to fail with that code, and `after/` has to build |
| `before/` and `after/` | A change, where both build and run |
| `thane/` and `react/`, `vue/`, … | A comparison. `unchecked` in the JSON says why the others are not compiled here |

- **The id** starts with the slug of its page: `debounce-an-input`, `debounce-an-input-leading`. An example of an API
  page starts with `api-`: `api-signal`. An error page's is its code: `thane414`, and more forms are `thane414-store`.
- **`files`** sets the order of the files. **`mark`** marks lines of the first one: `"4-6"`. **`height`** is the room
  the result has before it is there, in pixels.
- **`frame: true`** is for an example with routes, or one that changes the whole page. It has a `main.ts` of its own that
  mounts it, and runs in a frame at an address of its own. `data/examples/snippets/routing` is one.
  An app with texts has them in `content/` beside its `main.ts`, and always runs in a frame: `markdown` is one. The playground
  reads no texts, so such an example has no button to open it there.
- **`run: "click"`** is for one that is heavy.
- **Files are named** `components/ProductCard.ts`, `stores/Basket.ts`, `pages/Teas.ts`, `routes.ts`, as in an app: a name
  in PascalCase, in the folder of its kind.
  Imports are relative and end in `.js`.
- **Complete:** every import is there, and nothing depends on another example. Under 50 lines where that is possible,
  and about 40 are shown before the fold.
- **No network.** Data is in the file, or comes from a small `services/Api.ts` in the example that answers after a moment:

  ```ts
  /** Answers like a server would, after a moment */
  export const searchTeas = (text: string, signal: AbortSignal): Promise<Tea[]> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => resolve(teas.filter((tea) => tea.name.includes(text))), 400);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(signal.reason);
      });
    });
  ```

- **It looks right without styles of its own.** `src/styles/example.css` styles headings, buttons, fields, lists and
  tables in both themes, and gives the variables `--accent`, `--accent-text`, `--ink`, `--quiet`, `--line`, `--panel`,
  `--page`, `--good` and `--bad`, `button.quiet`, and red for `role="alert"`. Add `styles` when the example is about
  them, or needs a layout, and use the variables for colours.
- **Accessible:** real buttons, a `<label>` for each field, `alt` on images, `role="alert"` or `role="status"` for what
  appears. Realistic names and data: teas, books, trains, invoices. No `foo`, no "Item 1".
- **It mounts into a shadow root** on the page. Use a `ref()` to find an element and never `document.querySelector`.
- **Formatting** is Prettier's, with single quotes and 120 columns: `bun run format data/examples/snippets/<id>`.

Everything a page says that code does is something you have seen the code do. `bun run check` compiles; it does not
click. When an example has behaviour worth a claim, read it again as the browser runs it.

## The writing

The reader is a working developer in the middle of something else. Lead with the result: show the example, then explain
it. Show the problem before the feature that solves it.

- The second person and the present tense. One idea in a sentence, thirty words at most, and five sentences in a
  paragraph.
- British spelling: colour, behaviour, optimise, centre. Code keeps its own.
- No long dashes, and no "simply", "just", "easy", "obviously", "powerful", "seamless", "robust", "under the hood",
  "out of the box", "best practice", "note that", "let's". The check has the full list.
- No sales talk in the docs, and no praise of Thane. Say what it does.
- Limits are on the page where they bite.
- Each page stands alone: it repeats its imports and its setup, and never says "as above".
- Other frameworks are described from their own documentation, without judgement, with a link and the date it was read
  where a claim is more than a name.
- Vary how sentences and sections start. Three pages that open in the same way read as a machine's. Not every section
  needs a list, and not every list three items.
- A term of the glossary is linked by the build, and so is the name of an export or an error code in backticks. Write
  `signal()` and `THANE414`, without links of your own.
- Nothing is a placeholder. A page that is not finished is not there.

## What the site never says

- That Thane is the fastest framework, without where. It is first of the entries without a note in
  js-framework-benchmark, and a page that says so names the benchmark, the run and what a note is. Against its own
  earlier release it is level in speed.
- That it is the cheapest for coding agents: the data does not say so.
- A figure without a record, a quote or a user that was made up, or a feature that is planned as if it were there.
- The name of an AI product or of its maker. A model is "a large model", and an assistant "a coding agent".
- That Thane had a security problem, or how to misuse an old version of it.

## Headings and links

Every `##` and `###` has an id: `## Reading and writing {#reading-and-writing}`. An id is never changed once it is
published, also when the heading is. Links inside the site are addresses: `/docs/guide/signals#reading-and-writing`.

## The tutorial

`data/tutorial/03-lists/chapter.json` has the chapter's `title` and `description`. A step is a folder of it,
`data/tutorial/03-lists/02-keys/`, at the address `/learn/lists/keys`:

| File | What it is |
| --- | --- |
| `step.md` | Front matter with `title`, `description` (the goal, one line) and `learned`, then a few sentences that say what to do |
| `start/` | The project the reader gets: `main.ts` and the rest, as in `src/` |
| `answer/` | The same project when the step is done |

Optional front matter: `open` (the file that is open first), `challenge: true` (a task without instructions line by line),
and `startFails: THANE414` when the reader meets a build error on purpose. A step's text has no headings and no
tags. Code in it goes in a `ts` fence with `unchecked="a part of the answer"`. `bun run check tutorial` builds
both sides of every step.
