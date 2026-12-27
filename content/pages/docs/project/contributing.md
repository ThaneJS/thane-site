---
title: Contributing
description: How to report a bug, set the repository up, run its checks and send a change to Thane or to this site.
order: 40
checked: 2026-12-27
keywords: [pull request, issue, bug report, development setup, tests, verify]
related: [/community, /docs/project/roadmap, /docs/concepts/how-the-compiler-works, /docs/concepts/security-model]
---

The fastest way to help is a small app that goes wrong. Thane says that a page updates if it builds. A page that builds and does not update is therefore a bug, and an error message that leaves you puzzled is one too.

## Report a bug {#report-a-bug}

Open an issue in the [issue tracker](https://github.com/thanejs/thane/issues) with three things:

- the version: what `thane --version` prints;
- the smallest component that shows it, or a link to it in [the playground](/playground);
- what you saw, and what you expected.

For a page that is wrong without an error, say what you clicked. For a message that did not help, quote it and say what you had meant to write.

A vulnerability does not belong in a public issue. The [security model](/docs/concepts/security-model#report) says where to send it.

## Set the repository up {#set-up}

You need Git and Bun 1.5.0, the version that `engines.bun` in the repository names. Node is not needed.

```sh
git clone https://github.com/thanejs/thane.git
cd thane
bun install
bun run build
```

`bun run build` compiles the compiler and the runtime into `dist/`. To try your copy in an app, run `bun link` in the repository, and `bun link thane` in the app. Build again after each change.

The compiler is in `src/compiler/`, the runtime in `src/runtime/`, and what the two agree on in `src/contracts/`. The [architecture guide](https://github.com/thanejs/thane/blob/master/docs/contributing/architecture.md) walks through the parts.

## Check a change {#check-a-change}

One command runs what a pull request is checked with: formatting, the build, the example apps, the unit tests, and the browser tests in Chromium, Firefox and WebKit.

```sh
bun run verify
```

The first run of the browser tests needs the browsers, which `bunx playwright install` fetches. While you work, `bun run test` runs the unit tests alone. The [testing guide](https://github.com/thanejs/thane/blob/master/docs/contributing/testing.md) has the rest, down to the tools that compare sizes and speed before and after a change.

## Send it {#send-it}

1. Branch from `master`.
2. Make the change, with a test that fails without it.
3. Run `bun run verify`.
4. Open a pull request against `master`, and say what an app sees of it.

For something larger, such as a new form in templates, open an issue first. Thane has [one way to write each thing](/docs/concepts/design-decisions#one-way), so a proposal has to say which form it replaces, or what cannot be written today.

Three habits of the repository are good to know:

- **The docs are tested.** Each block of TypeScript in them is compiled, and the examples of the reactivity rules have to print what the page says. A change to a rule changes its page in the same pull request.
- **An error is two sentences:** what is wrong, and what to write. Each has at most 160 characters and names things as the file does.
- **Speed and size are measured, not guessed.** Bring numbers from the repository's own tools when a change is about either.

## Change this site {#this-site}

These pages have a [repository of their own](https://github.com/ThaneJS/thane-site). Each has a link that opens its source. Every example on the site is compiled by its build, so a pull request that breaks one does not pass.

## Licence and conduct {#licence}

Thane is under the MIT licence, and so are the text and the code of this site, and what you contribute. The project follows a [code of conduct](https://github.com/thanejs/thane/blob/master/CODE_OF_CONDUCT.md).
