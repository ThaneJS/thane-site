<img src="public/logo.svg" alt="" width="96" height="96">

# The Thane website

The home page, the docs, the tutorial, the examples, the playground and the benchmark pages of
[Thane](https://github.com/thanejs/thane), as one Thane app that builds to static files.

```sh
bun install        # needs Bun 1.5.0, and Chrome, Edge or Chromium for a build
bun run dev        # the site on http://localhost:4200, which follows what you write
```

## Where things are

| Folder | What is in it |
| --- | --- |
| `content/` | The pages, as Markdown: Thane makes a page of each file. `content/docs/guide/signals.md` is `/docs/guide/signals` |
| `src/build.ts`, `src/build/` | What the build makes besides: the pages that code writes, such as one for each error, and the files of the examples, the search and the playground |
| `data/examples/` | `snippets/` has the examples in the pages, each compiled and checked. `apps/` has the two store apps, and the React twin of one |
| `data/tutorial/` | The steps of Learn: a task, the files to start from, and the answer |
| `data/figures/` | Every figure on the site, with its source, its date and how it was measured |
| `data/thane/` | Thane's own changelog, error codes and rules, which some pages are made from. A script fetches them |
| `src/app/` | The app: layout, search, code windows, charts, the code editor, the tutorial and the pages of the playground |
| `src/playground/` | What runs beside the app in the playground: the compiler in a web worker, and the frame of the preview |
| `src/styles/`, `public/` | The site's CSS, and the files that are copied as they are: the logo, the icons, the pictures |
| `scripts/` | What runs after a build or beside it: the preview pictures, the checks, a server like the host's. [scripts/README.md](scripts/README.md) explains each |
| `tests/` | `unit`, `built` (over `dist/`), `e2e` (three browsers), `looks` (pictures) and `apps` (the stores) |
| `project/` | How to write a page, the decisions, the dependencies and what is open |

[project/AUTHORING.md](project/AUTHORING.md) says how a page and an example are made.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | `thane dev`: serves the site and rebuilds what you change |
| `bun run check [path]` | `thane check`, which has the links and the components in the texts, and then what only this site asks for: prose, figures, a page for each export |
| `bun run typecheck` | Checks the types of the app, the scripts, the tests and the playground |
| `bun run test` | The unit tests |
| `bun run build` | `thane build --prod --prerender` into `dist/`, then the preview pictures and the rules for the host |
| `bun run gates` | Checks what was built: head tags, images, links, sizes, text without scripts |
| `bun run test:built` | Tests over `dist/`: what the search finds, and that every example builds in the playground |
| `bun run test:e2e` | The browser tests, against `dist/`. `--project=chrome` runs one browser |
| `bun run test:looks` | How a page of each kind looks, beside the last time |
| `bun run test:apps` | The browser tests of the store apps |
| `bun run links` | Follows every link to another site |
| `bun run serve` | Serves `dist/` with the headers and redirects of the host |
| `bun run share` | Puts `dist/` at `https://share.thanejs.dev` for a while, to see the card of a shared link in the apps themselves |
| `bun run format` | Prettier |
| `bun run refresh:thane` | Fetches the texts of the installed Thane, and counts its rules and codes again |

## The Thane it documents

Thane comes from npm, in the version that `package.json` names. The site is built with it, the examples are compiled by it,
and the reference and the CLI pages are read from the package. The package does not hold Thane's changelog, error codes
and rules, so `data/thane/` has them. To move to a newer Thane:

```sh
bun add --exact thane@latest
bun run refresh:thane
bun run check          # names every page and example that the new version no longer agrees with
```

## A faster build

The build opens each page in a browser. With an ordinary Chrome that takes a few minutes, and with one that has no windows
about one. Playwright installs it, and `THANE_BROWSER` tells the build where it is:

```sh
bun run playwright install --only-shell chromium
export THANE_BROWSER="$(find ~/.cache/ms-playwright -type f -name chrome-headless-shell | head -1)"
```

On Windows it is a `chrome-headless-shell.exe` under `%LOCALAPPDATA%\ms-playwright`.

## How a shared link looks

WhatsApp, Slack, LinkedIn and the others fetch a page from the internet and draw its card themselves. To see the real
card before a deploy, the site on your machine is put at `https://share.thanejs.dev` for a while, through
[Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/), which every plan has. Once:

```sh
winget install Cloudflare.cloudflared   # on macOS: brew install cloudflared
```

And each time:

```sh
bun run build
bun run share
```

The first time, Cloudflare opens in the browser: choose `thanejs.dev`, and Authorize.

It prints a link of each kind of page. Send one to yourself, and the terminal shows which app asked for the page and its
picture. The pages, headers and pictures are the ones a deploy sends, and they come from Cloudflare as well. Two things
differ from the live site:

- The card names `share.thanejs.dev` where the live one says `thanejs.dev`.
- An app keeps the card of an address for a while. The links have the time of the build in them, so each build shows
  its own card. Facebook goes by the address without that: its Sharing Debugger fetches it again.

Anyone who has the address can open the site while this runs. Ctrl+C ends it. The first run makes the tunnel
`thanejs-share` and the DNS record of the address in the Cloudflare account, and later ones use them. Only the computer
that made the tunnel can: for another one, run `cloudflared tunnel delete thanejs-share` first.

## Deploying

The site is a folder of files: nothing runs on the host. It goes to
[Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/), at `https://thanejs.dev`, as
`wrangler.jsonc` says. The free plan has room for it: 20,000 files where the site has under 5,000, and no charge or limit
for requests to files.

A push to `master` deploys. GitHub builds the site and runs all checks, and the files that passed them go to Cloudflare. A
check that fails leaves the live site as it is. **Actions**, **CI** and **Run workflow** on GitHub does the same without a
push.

The build keeps the examples and pictures it made for the next one, so a changed text is live within a few minutes. A new
Thane compiles every example again, which takes a little longer.

Once, before the first time:

1. Make a Cloudflare account, and add `thanejs.dev` to it as a site on the free plan. Cloudflare shows two nameservers.
   Enter them where the domain was bought. A domain without a part before it needs that.
2. In Cloudflare, make an account API token with two permissions: **Workers**, **Admin** for the account, and
   **Workers Routes**, **Edit** for `thanejs.dev` alone. In this repository's settings on GitHub, under
   **Secrets and variables**, **Actions**, add it as `CLOUDFLARE_API_TOKEN`, and the account's id as
   `CLOUDFLARE_ACCOUNT_ID`.
3. Deploy. The first time makes the Worker `thanejs`, the DNS record of `thanejs.dev` and its certificate.
4. Change **Admin** to **Editor** in the token. Only
   [making a Worker](https://developers.cloudflare.com/workers/authorization/workers/) needs the first. The other
   permission stays, as each deploy sends the domain along.
5. In Cloudflare, for `thanejs.dev`, turn off **Security**, **Settings**, **Email Address Obfuscation**: it rewrites
   addresses and adds a script that the site's security policy refuses. **Web Analytics** may be on or off. The policy
   allows its script, which Cloudflare adds to the pages by itself.

Another host works if it applies `dist/_headers` and `dist/_redirects`. `PREVIEW_ORIGIN` at build time is optional: a
second origin for the playground's previews. Without one they run in a frame with an origin of its own.

## Licence

Everything here is [MIT](LICENSE), the text as well as the code. The fonts have the SIL Open Font License.
