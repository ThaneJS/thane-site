---
title: Set up an agent
description: Give a coding agent the Thane guide, the command that checks its work, and the few lines your own project needs.
order: 20
checked: 2026-12-27
keywords: [AGENTS.md, skill, skills, rules file, instructions, prompt, setup]
related:
  - /docs/agents/the-check-loop
  - /docs/agents/overview
  - /docs/agents/machine-endpoints
  - /docs/start/installation
---

An agent needs two things to work on a Thane app: the guide, and the habit of running `thane check`. In a new project both are there already.

## A new project {#new-project}

```pm
dlx thane init tea-shop
```

This writes the guide to `AGENTS.md` at the root, under a line that names the Thane version it is for. Most coding agents read a file of that name before they do anything else. The scripts in `package.json` include `check`.

Then say what you want built. A prompt that works from an empty folder:

<CopyPrompt what="a page that lists our teas, filters them by origin and remembers the basket" details="Keep the state in src/app/stores/Basket.ts, and the teas in a JSON file." />

## A project you have {#existing-project}

The guide is in the package, so pointing to it is enough. Put these lines in the file your agent reads, whatever it is called:

```text title="AGENTS.md"
This project uses Thane, a TypeScript UI framework. Read node_modules/thane/AGENTS.md whole before you write a component.
After every change run `bunx thane check`, and do what each `fix:` line says.
The work is done when it prints "Check passed."
```

Pointing has an advantage over copying: the guide is always the one for the version you have installed. If your agent only sees files in the root, copy it there, and copy it again after each upgrade of Thane.

## An empty folder, and an agent that starts by itself {#skill}

Before the first install there is no package to read. For that case the repository has the same guide as a skill, a folder that several agents know how to load:

```sh
npx skills add thanejs/thane
```

An agent that has no such feature can read the guide from this site: [`/AGENTS.md`](https://thanejs.dev/AGENTS.md).

Use one of these ways and not all of them. The text is the same each time, and reading it twice costs tokens and adds nothing.

## What to add for your project {#your-own-lines}

The guide says how Thane works. It cannot know how your app works. Lines that help are the ones an agent would otherwise have to guess:

```text title="AGENTS.md"
Where things are: pages in src/app/pages, components in src/app/components, one store for each subject in src/app/stores.
The API is described in docs/api.yaml. Requests go through send() in src/app/services/Api.ts, which throws on an error status.
Text is in English, prices are in pence, and dates come as ISO strings.
Run `bun run test` before you finish. Do not change thane.config.json.
```

The last sentence is there for a reason. A rule that is turned off passes every check.

Leave out what the guide or the build says already. Advice such as "remember to call the signal" is covered by an error, and every line you add is read on every task. Leave out rules from other frameworks too: "memoise callbacks" or "always return a clean-up" makes the work worse here.

## Let it see the page {#let-it-see}

The check reads code. If your agent can open a browser, tell it how to start the app: `thane dev --port 4300`. Errors in an open page are printed in that terminal too, where the agent can read them. A port of its own keeps it off the server that you have running.

## Check the setup {#check-the-setup}

Ask for something small, such as "add a button that empties the basket", and watch the order of things. It should read the guide, write, run the check, and stop when that passes. If the first draft has `className` or `useState` in it, the guide was not read: look at the name and the place of the file.
