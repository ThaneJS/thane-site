---
title: Quick start
heading: From nothing to a running app
description: Make a Thane project, run it, change it while it runs, and see what the build says about a mistake.
order: 20
checked: 2026-12-27
related: [/docs/start/installation, /docs/start/project-layout, /docs/start/tour, /learn]
---

You need [Bun](https://bun.sh) 1.5.0, and `bun --version` prints the one you have. On a machine with only Node and npm, Bun can be [a package of the project](/docs/start/installation#npm-alone).

## Make a project and run it {#make-a-project}

```pm
dlx thane init my-app
cd my-app
install
run dev
```

`thane init` writes nine files and installs nothing, which is why `install` is a step of its own. The last command starts a development server at `http://localhost:4200`. When that port is taken, it asks for another.

Open the address. The page has a button that counts its clicks.

## Change it while it runs {#change-it}

Click the button a few times and leave the page open. Then give the store a `reset`, and the component a button that calls it. The lines to add are marked:

<Example id="quick-start-first-change" />

Save both files. The new button is there, and the count is still what you had clicked it up to. An edit replaces the changed component in the open page and hands its signals their old values. You do not have to click your way back after each one.

`count` lives in `stores/Counter.ts` because a store is where shared state goes: any component can import it. State that belongs to one component goes [in its setup](/docs/guide/signals).

## Make a mistake on purpose {#make-a-mistake}

Take the call away in the template, so that `${count()}` is `${count}`, and save. The terminal says:

```text
src/app/components/App.ts:8:43 - error THANE414: `${count}` is the signal `count` itself, a function, and not its value.
  fix: Call it: `${count()}`.
```

The page stays on the last version that worked. Write what the `fix:` line says, save, and it goes on from there.

## Check it, and build it {#check-and-build}

```pm
run check
run build
```

`check` reports type errors, reactive mistakes and template errors without building anything, and ends with `Check passed.` when there are none. Run it before you commit, or [in CI](/docs/recipes/run-checks-in-ci).

`build` writes `dist/`, a folder of files that [any static host](/docs/recipes/deploy-to-a-static-host) can serve. To look at that build on your own machine, use the `serve` script.

## Where to go next {#next}

- [The tour](/docs/start/tour) shows each part of Thane in ten minutes, with an example you can click.
- [The tutorial](/learn) has you write the code, one step at a time.
- [Project layout](/docs/start/project-layout) says what each of the nine files is for.
- [Set up an agent](/docs/agents/set-up-an-agent) is for when a coding agent will write most of it.
