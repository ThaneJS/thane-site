# Decisions

What was chosen where the spec left a choice, and why.

## The compiler runs in the visitor's browser

The spec names this as the largest risk and asks for a spike. It worked, and there is no compile service.

- Thane's own compiler, from the package, is bundled for a web worker (`src/playground/compiler/build.ts`). What it takes from
  the machine is replaced: the file system by a map of files, and the native TypeScript by TypeScript 6 in JavaScript.
  Bun's bundler is left out: each file stays a module, and an import map joins them.
- It satisfies one function, `compile(files, options)`, in `src/playground/compiler/contract.ts`. The page does not know where
  that runs, so a service could take its place.
- `src/playground/compiler/in-bun.ts` runs the same build in Bun. `tests/built/playground.test.ts` builds every live example
  with it, so each one that a page shows opens in the playground.
- The cost is the first visit: 0.7 MB, of which TypeScript is 0.4. It is loaded once, on the playground and when a visitor
  presses "Edit", and kept by the browser. The page can be read and the code seen meanwhile.

### TypeScript 6 in JavaScript, and not 7 in WebAssembly

Thane builds with TypeScript 7, a native program. Its WebAssembly build is a download of 13 MB, and a compiler in a worker
starts after it. The three ways that were measured, each compressed:

| | Download of TypeScript | What is lost |
| --- | --- | --- |
| TypeScript 7 in WebAssembly | 13.4 MB | Nothing |
| TypeScript 6 in JavaScript, cut down | 0.42 MB | Nothing in a project that builds: see below |
| Only its parser, which Thane reads code with | 0.16 MB | Every type error, the rules of Thane that ask for a type, and the completions |

Other playgrounds are small because they leave the type check out (Solid, Svelte and Preact) or load it from another site
(Vue, with TypeScript 6 in JavaScript as well). Here the check is what the page is there to show.

- `typescript/cut.ts` takes TypeScript's source apart and keeps the parser, the checker and the printer.
  `typescript/standin.ts` answers what Thane's compiler asks TypeScript 7, in the same shapes.
- Both versions said the same of 855 projects: every example, every lesson and each with mistakes put in. Of 600 broken at
  random places, 58 had fewer follow-on errors, and one had another wording.
- Version 6 is the last in JavaScript. When Thane uses something that only a later TypeScript has, the choice is to be made
  again.

## Thane comes from npm

The site installs the release that its readers install. Three texts that pages are made from are in Thane's repository and
not in its package: the changelog, the error codes and the reactivity rules. `data/thane/` has them as they are at the
tag of that release, with the lines the "Source" links lead to. They are files of this repository, so that a build needs no
network, and a change in them is seen in the diff. `bun run check` fails when they are of another version than the package.

## An editor of our own

`src/app/editor/` is one component, `CodeEditor`, written with Thane. The page's own text field has the text, the cursor and
the keyboard, with its letters transparent, and the same code lies under it in its colours. So typing, touch, input methods
and screen readers work as in any field, and the component adds what a code needs: indenting, brackets, several cursors,
folds, search, problems, and completions from the TypeScript that the playground has in memory.

CodeMirror 6 was here before, and it was good. It was 21 packages and a download of 167 KB, where the editor, with the rest
of the playground's page, is now 30. It looks and works the same, down to the keys.

- A field has one selection. The others are drawn, and a key that writes at several places is handled by the editor.
- Each change makes a new history step, or joins the last, as the browser's own undo does not know the brackets that the
  editor adds.
- In a long file only the rows near the view are on the page. When lines wrap, all are, as their heights are not known.
- A letter in a file of 280 lines takes 6 ms of work, and took 5 with CodeMirror. In one of 2,300 it is 24 to 5: the whole text is read again for its colours each time. No file here is near that.

## One reader for colours

`src/app/editor/services/Highlight.ts` colours the code of the pages when the site is built, and the code in the editor as someone types.
It knows the languages that the site shows. Shiki, which it replaced, brought 45 packages. A language that a page needs and it
does not know is a list of patterns there.

## Previews run in a frame with an origin of its own

The frame has `sandbox="allow-scripts …"` without `allow-same-origin`. The browser gives it an origin that nothing else
has, so code in it cannot read the site's storage, its cookies or its pages. Its address bar, history and storage are
stand-ins, as such an origin has none. A second domain does the same with less work in the frame, and `PREVIEW_ORIGIN`
sets it.

## Thane makes the pages

Until Thane 0.5 the site had a build of its own around `thane build`: a reader for Markdown, a highlighter, a program that
opened the pages, and the files for agents. Thane 0.6 does all of that, so the site is an ordinary app now. Its texts are in
`content/`, one route, `/*`, shows them, and `src/build.ts` adds the pages that code makes.

What stays the site's own is what another site would do in another way: the preview pictures, the headers of its host, the
search, the playground, and the check of its prose. `scripts/README.md` has the list.

## Examples are files, not text in a page

Each example is a folder with real files, compiled at every build. A page names it. That makes a page that shows code
which does not build impossible, and lets the same files run on the page, open in the playground, and go into the
Markdown for agents.

## Live examples are compiled beforehand

A reader who only looks gets a small module and Thane's runtime, which are on the page anyway. The compiler is loaded when
they press "Edit".

## The search is a file

The index is one JSON file, made with the pages and loaded when the search is opened. The texts for the excerpts are a
second one, loaded after it. It knows the words of other frameworks (from the `comingFrom` lines), error codes, and the
text of an error message that is pasted in. Nothing that is typed leaves the page.

## The headline is about the guarantee

"If it builds, it updates" comes first, as the spec says. Against 0.2.0 the text says that speed is level.

The site calls Thane the fastest framework in the public benchmark, and says of which list: the entries without a note,
where 0.2.0 is first in each of its three official runs. The entries ahead of it in the whole list have a note for
doing by hand what a framework is for. The benchmark's page has both places.

## Nothing runs on the host

The site is files. The spec also asks for a page's Markdown at the page's own address, for a client that sends
`Accept: text/markdown`. Only a function on the host can do that, for every page that is asked for, so it was left out:
an agent gets what a reader gets. The Markdown of a page is a file of its own, at the page's address with `.md`.

Cloudflare has two products for such a site, Workers and Pages, with the same free plan for files. It is on Workers, as
Cloudflare says to start new sites there. Its settings are in `wrangler.jsonc`.

## What was left out

| Part | In the spec | Why |
| --- | --- | --- |
| MCP server | may | `/api.json`, `/errors.json`, `/examples.json` and `llms.txt` answer the same questions without a server to run |
| Version switcher | once a second version exists | There is one |
| npm packages in the playground | later | It would run third-party code from another address |
| The React twin in the playground | | It is shown beside the Thane store and in the download, and does not run there |
