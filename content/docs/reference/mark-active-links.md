---
title: markActiveLinks
heading: markActiveLinks()
description: Marks every link to the page the user is on with aria-current. Called once, and styled with one rule.
group: API of thane/router
order: 254
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/recipes/active-links
  - /docs/reference/is-active
  - /docs/guide/accessibility
  - /docs/guide/routing
---

<Signature of="markActiveLinks" />

Which tab is the open one? People see a bold word, and a screen reader needs to be told. `aria-current="page"` is the attribute for it, and a style can ask for the same attribute. After this one call, every link has it that leads to the current path.

## Parameters {#parameters}

None.

## Returns {#returns}

Nothing. Call it in the entry file, before or after `mount()`.

## Example {#example}

<Example id="api-mark-active-links" />

The template of the links says nothing about it. The rule is `nav > a[aria-current='page']`, in the component's own styles.

## Usage {#usage}

### Tabs under a picture {#tabs}

The same call serves tabs that are routes. Here the scroll position stays when the tab changes, which is an option of `mount()`:

<Example id="api-mount-scroll" />

### Links in the text {#links-in-text}

It looks at every `<a href>` of the document, not at navigation alone. A link in an article to the page it stands on is marked as well, which is right for a screen reader. Style the attribute inside your `nav`, and the text stays as it is.

### Sections {#sections}

A link to `/work` is not marked on `/work/harbour`, since that is another page. For a section, use a class with `isActive('/work/*')`.

<Example id="api-is-active" />

## Caveats {#caveats}

- **It runs when a page of a route is on the screen.** That is after the page has loaded, and later than `isActive()`, which follows the address.
- **Links that appear later wait for the next navigation.** A menu that is opened after the page was shown has unmarked links. Use `isActive()` for those.
- **The paths are compared, a trailing slash aside.** The query and the hash of a link do not count.
- **It is not in the bundle until you import it.**

## Common mistakes {#common-mistakes}

Do not write `aria-current="page"` on a link in a template as well. This call sets that value and removes it on all links of the document, and would take yours away. Other values, such as `step`, are left alone.
