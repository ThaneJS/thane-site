---
title: The page you are on
description: Mark the link to the current page, for the eye and for a screen reader.
learned: "`markActiveLinks()` puts `aria-current=\"page\"` on the links to the current page, and one CSS rule draws them."
open: main.ts
---

The header has two links, and nothing says which page you are on. The router knows. Import `markActiveLinks` from
`thane/router`, and call it in `main.ts` before the shop is mounted:

```ts unchecked="a part of the answer"
markActiveLinks();
```

From then on, each change of page puts `aria-current="page"` on the links to it and takes it off the others. A screen
reader says "current page" there. For everyone else, a rule in the shell:

```ts unchecked="a part of the answer"
nav a[aria-current='page'] {
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}
```

Go back and forth between the two pages, and then open a tea: neither link is marked, as that page is neither of them.

This is the shop you set out to build. It has a list with a search, a page for each tea, and a basket that adds up and
survives a reload. The next chapter gets it out of here.
