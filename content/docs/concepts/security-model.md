---
title: Security model
description: What Thane guarantees about untrusted data, the build and the dev server, and what stays your job.
order: 50
checked: 2026-12-27
keywords: [XSS, escaping, sanitise, innerHTML, untrusted data, CSP, Trusted Types, secrets, vulnerability]
related:
  - /docs/recipes/render-trusted-html
  - /docs/recipes/content-security-policy
  - /docs/recipes/environment-variables
  - /community
---

Can a value that a visitor typed run as code in someone else's browser? In the text of a page, no. In an address or a style, it depends on you. This page draws the line, for the page, the build and the server on your machine.

## Text is text {#text-is-text}

A `${…}` between two tags writes a text node. Whatever is in the value, the browser never reads it as HTML. Sign the guest book with the tag that is already typed in:

<Example id="security-model-text" />

There is nothing to escape and nothing to switch on. Thane has no form that takes a string of HTML: a template is compiled during the build, and no string of your app is turned into markup by the runtime. When you do have HTML to show, from a content system or a Markdown file, that is a step of your own, with a sanitiser: [render trusted HTML](/docs/recipes/render-trusted-html).

## Attributes are written as given {#attributes}

The name of an attribute is fixed in the template. Its value is written as it is, and Thane does not inspect it. For most attributes that is harmless. Four need care when the value comes from someone else: `href`, `src`, `style` and `srcdoc`. An address may start with `javascript:`, and a link with that address runs it on a click.

Check the address before it becomes a link:

<Example id="security-model-link" />

`webAddress()` lets `http:` and `https:` through and nothing else, because a list of what is allowed cannot miss a scheme. In a real app, put a function like it beside the code that reads the data.

An attribute that holds a program is not written at all. `onclick=${…}` is a build error, and so is any other bound attribute that starts with `on`:

<Example id="security-model-onclick" />

## Addresses {#addresses}

Parameters are encoded when `href()` and `navigate()` build an address, and decoded when a page reads them. A parameter that is empty, `.` or `..` is refused there, because a browser would read it as another path.

What a page gets from its address is still typed by a stranger: anyone can choose `route.params.id`. A guard such as `canEnter` runs in the visitor's own browser, so it decides what the page shows and no more. What a person may read or change is decided by your server, for every request: see [authentication](/docs/recipes/authentication).

## Everything in the bundle is public {#public-bundle}

An app without a server has no place to keep a secret. A `"define"` in the config file, and every environment variable whose name starts with `THANE_`, ends up as text in the files you publish. An address of an API belongs there, and a key that must stay private does not.

## What the runtime does {#runtime}

The runtime reads and writes the DOM and the browser's history. It sends no requests of its own, keeps nothing in the browser's storage, and uses neither `eval` nor `Function`. The only code it loads is the pages your route table names.

A strict Content-Security-Policy is therefore possible. Two cases need a line in it:

- **Trusted Types.** With `require-trusted-types-for 'script'`, a browser refuses the constant markup that templates are made from. Define a `default` policy before the app starts.
- **Prerendered pages** hold their styles and one short script inline. The script is the same in every build, so its hash can stand in the policy.

Both are worked out in [content security policy](/docs/recipes/content-security-policy).

## What a build does {#build}

- **It reads your code and does not run it.** What it works out beforehand, such as a first value in a template, it reads from the syntax. A macro import, which Bun would run while it bundles, is refused.
- **One option runs the app:** `--prerender`. It opens the pages in a headless browser on the machine, against a server on `127.0.0.1`, and sends no request anywhere else.
- **It writes in two places:** the output folder and `.thane`. It does not write through a link, and it does not empty a folder outside the project unless you say so on the command line.

The tools around a build are less careful. A package may have an install script, and Bun reads the `bunfig.toml` of the folder it is started in. Look at a project from somewhere else before you run anything in it, a `thane` command included.

## The server on your machine {#dev-server}

`thane dev` is for development. It listens on `localhost`, and answers a request that names it as `localhost`, by an IP address, or by the name you gave with `--host`. A page of another site cannot read your build by pointing a name at your machine.

With `--host 0.0.0.0` everyone on the network can open the development build, source maps included. Do that on a network you trust, and never on a public address. What visitors get is the output of `thane build --prod`, on [a static host](/docs/recipes/deploy-to-a-static-host).

## What is yours {#yours}

| Thane takes care of | You take care of |
| --- | --- |
| Text in a page | HTML that you put in yourself |
| Names of attributes | Addresses and styles from other people |
| Encoding parameters of an address | What a parameter may be, and who may see the page behind it |
| Reading your project without running it | The packages you install |
| Refusing code in attributes | The headers of your host, such as the policy above |

## Report a vulnerability {#report}

Do not open a public issue for one. Use **Report a vulnerability** on the [Security tab of the repository](https://github.com/thanejs/thane/security), which only you and the maintainer can see. The [security policy](https://github.com/thanejs/thane/blob/master/SECURITY.md) has an e-mail address too, says what to send, and gives the times in which you can expect an answer and a fix.
