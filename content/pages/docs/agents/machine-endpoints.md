---
title: Machine endpoints
description: The Markdown, text and JSON this site serves to agents and scripts, with what is in each file and when to use it.
order: 40
checked: 2026-12-26
keywords: [llms.txt, llms-full.txt, markdown, api.json, errors.json, Accept header, content negotiation]
related:
  - /agents
  - /docs/agents/set-up-an-agent
  - /docs/reference/api
  - /errors
---

Every page of this site is also there for programs, in Markdown. A few files gather the docs in different sizes, and others hold the exports, the errors and the examples as data. All of them are made by the same build as the pages, so they say the same thing. No key and no account is needed.

## Which one to use {#which-one}

| You want | Take |
| --- | --- |
| An agent that writes Thane code | [`/AGENTS.md`](/AGENTS.md), and nothing else to begin with |
| The answer to one question | [`/llms.txt`](/llms.txt) to find the page, then that page as Markdown |
| A tool that explains errors | [`/errors.json`](/errors.json) |
| Completion, or a check of names | [`/api.json`](/api.json) |
| Working code to imitate | [`/examples.json`](/examples.json) |
| A copy of the docs for a search index | [`/llms-full.txt`](/llms-full.txt) |

Start small. A model that is handed all the docs for a change of one line pays for them at each step, and finds the line no faster.

## Texts {#texts}

| Address | What is in it |
| --- | --- |
| [`/llms.txt`](/llms.txt) | One paragraph on Thane, then a link to the Markdown of each page with a line about it, by section |
| [`/llms-small.txt`](/llms-small.txt) | The agent guide, under 3,000 words: every accepted form, how to run and build, errors and fixes |
| [`/AGENTS.md`](/AGENTS.md) | The same guide under the name that agents look for. Its first line has the version of Thane |
| [`/llms-medium.txt`](/llms-medium.txt) | Guides, recipes and reference |
| [`/llms-full.txt`](/llms-full.txt) | Every page of the docs and every error code, in reading order |

The last two are large. See whether they fit your model before you put them into a prompt.

## One page as Markdown {#one-page}

Add `.md` to the address of a page: `/docs/guide/signals` is `/docs/guide/signals.md`. The start page is `/index.md`. A client that prefers Markdown can ask for it at the normal address, with a header:

```http
GET /docs/guide/signals
Accept: text/markdown
```

What comes back starts with a few lines about the page: title, description, address, and the version of Thane it was checked against, with the date. A running example is there as the full code of its files. An error example has the code that fails, what the build prints, and the corrected code. Links lead to the Markdown of other pages.

In the HTML of a page, a `<link rel="alternate" type="text/markdown">` in the head names the same file. The buttons under a page's title copy it or open it.

## Data {#data}

| Address | What is in it |
| --- | --- |
| [`/api.json`](/api.json) | Every export: name, module, signature, a summary, the version it came with, whether it is deprecated, its page and its source |
| [`/errors.json`](/errors.json) | Every error code: name, severity, cause, an example of the message and the fix, and its page |
| [`/examples.json`](/examples.json) | Every example on the site: title, summary, the pages that show it, and its files in full |
| [`/data/index.json`](/data/index.json) | The list of data sets behind the figures of this site, with their dates and sources |
| `/data/<name>.json`, `/data/<name>.csv` | One data set, such as [`/data/app-size.json`](/data/app-size.json) |

The first three carry a `thane` field with the version they describe. A script on another site may read all of these files, as they allow any origin.

## What they are not {#limits}

- **There is no search by request.** The search of the site runs in the browser. An agent finds a page through `/llms.txt`.
- **They follow the site and not your project.** The site describes one version of Thane, which can be newer than yours. The guide for the version you have installed is `node_modules/thane/AGENTS.md`.
- **The JSON has no version number of its own.** Fields may be added. Read the ones you need, and ignore the rest.
