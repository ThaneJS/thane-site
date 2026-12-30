---
title: Design decisions
description: Why Thane has no JSX, no virtual DOM and one way to write each thing, and what each of those choices costs.
order: 40
checked: 2026-12-27
keywords: [why, JSX, virtual DOM, tagged templates, opinionated, trade-offs, Bun, strict]
related:
  - /docs/concepts/reactivity-model
  - /docs/concepts/how-the-compiler-works
  - /docs/concepts/known-limitations
  - /compare
---

Every framework is a set of answers to the same questions. These are Thane's, each with the reason and the bill. If a cost on this page is one you cannot pay, that is worth knowing before you start.

## No JSX {#no-jsx}

A Thane component is a plain `.ts` file. A template is a tagged template literal, which JavaScript has had since 2015, so TypeScript parses it as it stands. There is no new grammar, no file format, and no extension that an editor needs before it can open the file. The markup is HTML, so what you copy from a page or a design tool needs few changes.

What you lose:

- To TypeScript, the text between the `${…}` is a string. A misspelt tag or a missing quote is found by Thane's compiler, when the check runs, and not by the editor as you type.
- Without an editor extension for `html` templates, the markup has no colours and no completion. [Editor setup](/docs/start/editor-setup) has what helps.
- An untyped parameter of a handler shows as `any` in the editor. The check knows its type, and the editor does not.
- In a template, `@click=${count(count() + 1)}` runs on the click. The same expression in any other template literal would run at once. The grammar is TypeScript's, and the meaning is the compiler's.

## No virtual DOM {#no-virtual-dom}

A framework with a virtual DOM runs your component again, gets a description of the page, and compares it with the last one. That works for any code, because nothing has to be known beforehand. It also does work in proportion to the size of the component, for a change of any size.

Thane knows from the build which node belongs to which signal, so a change goes straight there. No description of the page is kept in memory, and there is nothing to memoise.

What you lose is freedom in how a template is made. It has to be readable at build time, so a function that assembles markup from parts is refused. Choices are `when()`, repetition is `repeat()`, and a component picked at run time is [a small pattern](/docs/recipes/dynamic-components) instead of a variable.

## A setup that runs once {#setup-runs-once}

With no render to repeat, a component's function has one job: to connect state to a template. Timers, sockets and handlers are made there and stay the same for as long as the component lives.

The cost is a rule that has to be learnt. A value read into a variable stays what it was. People and coding agents who bring the habit of components that run again will write that variable. The answer is `THANE417`, which refuses it. More: [the reactivity model](/docs/concepts/reactivity-model#setup-is-not-render).

## One way to write each thing {#one-way}

A second spelling is not a convenience here. It is an error that names the first. `whenElse()` was removed once `when()` took a second template. A component's selector comes from its name and cannot be chosen, and imports may not be renamed.

Clean-up is an example. Several frameworks take a function that an effect returns, and others have a hook. Thane has the hook, `onCleanup()`, which also works in a setup and in a helper that either of them calls. Allowing both would be friendlier for a day, and every code base would hold both for years. So the other form does not build:

<Example id="design-decisions-returned-cleanup" />

Two components of different authors therefore look alike, a review is about what the code does, and a coding agent has one form to learn from the code around it.

You pay in familiarity. Things you know from elsewhere are refused although their meaning is clear, and sometimes the form you prefer is the one that lost. There is no plugin system in which to bring it back.

## Errors, and few warnings {#errors-over-warnings}

A reactive mistake rarely breaks a page. It leaves a number that no longer changes, and somebody notices weeks later. Most frameworks report such code in a linter you may not have, or in the console once it has happened. Thane's build stops.

A type error stops the build as well. So does a load whose failure nothing on the page shows.

The costs are real:

- You cannot try something half finished. The unhandled failure has to be handled before you see the page, though `lint` can turn most rules [into warnings](/docs/reference/configuration#lint) meanwhile.
- A rule can be wrong about your code. It reads the code without running it, and code that is right may look like the mistake. There is no comment to silence one line, so you write it another way or change the rule for the whole project.
- An upgrade can break a build that passed. New versions may add rules.

What the build cannot see, it does not claim to: [what only a running app shows](/docs/reference/reactivity-rules#only-a-running-app).

## No server rendering {#no-server-rendering}

Thane makes apps that need no server of their own. The output is files, and any static host will do. A build can write [each page with its content](/docs/guide/prerendering). The app replaces that content in one step when it starts, so no two trees are matched and there is no mismatch to debug.

For a page whose content depends on who asks, this is the wrong tool. A shop with a hundred thousand products that change every hour needs HTML made on request. Thane does not do that.

## One exact version of Bun {#one-bun}

Thane's compiler writes code that Bun then parses, bundles, splits and minifies. A different Bun can make a different app out of the same input. Each release is therefore tested with one version, and refuses to run on any other.

The gain is that the app you build is the one the tests ran on, on your machine and in your workflow. The cost is a second version number to keep in step, and a wait for the next Thane before you can build with a newer Bun. A machine that has only Node gets Bun [as a package of the project](/docs/reference/cli#bun).

## Styles in the ordinary document {#light-dom}

Components render into the normal tree of the page and not into shadow roots. Your global styles reach them, forms and labels work across them, and a test finds elements with a plain selector. Styles are kept apart by a class that the build adds.

That is a weaker wall. A parent's rule for `p` reaches the paragraphs of its children, so a rule in a shell component should name a class or a direct child.
