# Decisions

What was chosen where the spec left a choice, and why.

## The compiler runs in the visitor's browser

The spec names this as the largest risk and asks for a spike. It worked, and there is no compile service.

- Thane's own compiler, from the package, is bundled for a web worker (`src/playground/compiler/build.ts`). What it takes from
  the machine is replaced: the file system by a map of files, and the native TypeScript by the WebAssembly build of the same
  version, 7.1.2. Bun's bundler is left out: each file stays a module, and an import map joins them.
- It satisfies one function, `compile(files, options)`, in `src/playground/compiler/contract.ts`. The page does not know where
  that runs, so a service could take its place.
- `src/playground/compiler/in-bun.ts` runs the same build in Bun. `tests/built/playground.test.ts` builds every live example
  with it, so each one that a page shows opens in the playground.
- The cost is the first visit: TypeScript is 13 MB and does not get smaller by compression. It is loaded once, on the
  playground and when a visitor presses "Edit", and kept by the browser. The page can be read and the code seen meanwhile.
  Without the type check it would be 0.2 MB, and half of what Thane promises would be missing.
- The memory of the worker was followed over sixty builds and stays level, at about 118 MB.

## Thane comes from npm

The site installs the release that its readers install. Three texts that pages are made from are in Thane's repository and
not in its package: the changelog, the error codes and the reactivity rules. `content/thane/` has them as they are at the
tag of that release, with the lines the "Source" links lead to. They are files of this repository, so that a build needs no
network, and a change in them is seen in the diff. `bun run check` fails when they are of another version than the package.

## CodeMirror 6, and not Monaco

Monaco looks more like VS Code, is larger, and has weak support for phones. Its main gift is a TypeScript service, and the
playground has TypeScript in memory already, in the version Thane uses: completions, the types of names and "go to
definition" come from there. CodeMirror is smaller, works on phones and with screen readers, and takes the site's colours.

## Previews run in a frame with an origin of its own

The frame has `sandbox="allow-scripts …"` without `allow-same-origin`. The browser gives it an origin that nothing else
has, so code in it cannot read the site's storage, its cookies or its pages. Its address bar, history and storage are
stand-ins, as such an origin has none. A second domain does the same with less work in the frame, and `PREVIEW_ORIGIN`
sets it.

## One route for each page

Thane prerenders the routes that have no parameters. The build makes one page from each Markdown file, so each has its own
HTML, head, image and Markdown twin. The app itself has few routes: it loads the page's fragment when a visitor follows a
link, and starts from the HTML that is there when they arrive.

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
