---
title: Editor setup
description: Thane needs no editor plugin. What your editor knows by itself, how to colour and format templates, and where the build's messages show.
order: 40
checked: 2026-12-27
related: [/docs/guide/typescript, /docs/recipes/linting-and-formatting, /docs/start/project-layout, /docs/agents/the-check-loop]
---

A Thane component is a plain TypeScript file, so any editor that understands TypeScript understands most of it on the first day. There is no language server to install, and Thane publishes no plugin. This page says what that covers, what it leaves out, and how to close the gap.

## What works with no plugin {#without-a-plugin}

Inside each `${…}` you are in ordinary TypeScript. Completion, hovers, "go to definition", renaming and finding references work on signals, stores, props and the items of a list. An unknown prop, a missing one and a misspelled field are underlined as you type.

What the editor cannot see is the template around the `${…}`. To TypeScript that is a string. These are the same mistakes seen from both sides:

| The mistake | In the editor | `thane check` |
| --- | --- | --- |
| A prop that is misspelled, missing or of another type | Reported | Reported |
| A key of `repeat()` that the items do not have | Reported | Reported |
| A signal shown without its call, `${count}` | Nothing | `THANE414` |
| An object where text belongs | Nothing | A type error |
| A handler for another event | Nothing | A type error |
| A `.map()` of templates | Nothing | `THANE404` |
| A tag that is not closed, or an attribute from JSX | Nothing | `THANE009`, `THANE006` |

The parameter of a handler is one more gap. In `@click=${(e) => …}` an editor shows `e` as `any`, while the check gives it the event's type. Write the type yourself, `(e: PointerEvent) => …`, where you want completion on it. The check tells you when it is the wrong one.

## Show the check's messages {#show-the-messages}

The least work is `thane dev` in the editor's own terminal. It prints every message after each save, starting with the file, the line and the column. Most editors make a link of that.

Visual Studio Code can also put the messages in its Problems panel and underline the lines. It needs a task that knows how a message is written:

```json title=".vscode/tasks.json"
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "thane check",
      "type": "shell",
      "command": "bun run check",
      "problemMatcher": {
        "owner": "thane",
        "fileLocation": ["relative", "${workspaceFolder}"],
        "pattern": {
          "regexp": "^(.+?):(\\d+):(\\d+) - (error|warning) (\\w+): (.*)$",
          "file": 1,
          "line": 2,
          "column": 3,
          "severity": 4,
          "code": 5,
          "message": 6
        }
      }
    }
  ]
}
```

For any other tool, `thane check --json` prints [one JSON object for each message](/docs/reference/cli), with the same fields.

## Colours in templates {#colours}

Without help, an editor colours a template as one long string. Extensions that colour the `html` and `css` templates of Lit go by the names of the tags, and Thane's tags have the same names. One of those is usually enough.

Such an extension knows nothing of Thane, however. Features beyond the colours, such as checking the templates, are made for Lit and may complain about `bind:value` or `class:busy`. Turn those off, and leave the checking to `thane check`.

## Formatting {#formatting}

[Prettier](https://prettier.io) formats `html` and `css` templates by itself, together with the TypeScript around them. These are the options that Thane's own code is formatted with:

```json title=".prettierrc"
{
  "singleQuote": true,
  "printWidth": 120,
  "htmlWhitespaceSensitivity": "strict"
}
```

A width of 120 suits templates, which are nested more deeply than other code. The third option makes Prettier keep the white space around every element as you wrote it. The price is a line that starts with `></div` now and then.

> [!WARNING]
> **A line break is no space.**
>
> In a browser, a line break between two buttons shows as a space. In a Thane template it shows [as nothing](/docs/guide/templates#whitespace). When a line gets too long, Prettier turns the space in `</button> <button>` into a line break, and the two buttons touch. Set their distance in CSS with `gap`, or write the space as `&#32;`.

If you would rather format templates by hand, set `embeddedLanguageFormatting` to `"off"`. Prettier then leaves the text of every template as it is.

## Types that are generated {#generated-types}

Two kinds of types do not come from your own files. The type of an imported `.css` file comes with Thane. The types of your routes, which make `navigate('/abuot')` an error, are written to `.thane/types` by `dev`, `build` and `check`.

A fresh clone has no `.thane` folder, so route types are missing until one of those has run. To write them and nothing else:

```pm
exec thane types
```

`thane/tsconfig.json` includes the folder already. If the editor still shows old routes, restart its TypeScript service.
