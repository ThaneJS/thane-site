---
title: Roadmap
description: What is known to be missing in Thane, what is missing on purpose, and what there is no promise for.
order: 70
checked: 2026-12-27
keywords: [plans, future, planned features, missing, SSR, 1.0]
related:
  - /docs/concepts/known-limitations
  - /docs/project/releases
  - /docs/project/contributing
  - /docs/project/versioning
---

There are no dates here, and nothing on this page is promised. It sorts what the repository says about the edges of Thane: open, missing, or left out on purpose. Choose Thane for what it does today.

## Open {#open}

These are written down as gaps, in the documentation or as tests that are known to fail:

- **A failure of an unexpected class.** A `failed` template that handles one class of error shows nothing for the others, and the build does not notice. The case is under [known limitations](/docs/concepts/known-limitations#not-reported).
- **A signal made two calls deep in a computed.** The build sees one made in the computed itself or in a function it calls, and not one call further.
- **Cycles in production.** Signals that keep setting each other are stopped with an error in a development build. A production build has no check for it.

## Not there {#not-there}

Other frameworks have these. The repository lists them as missing, and does not say whether any of them will come:

- Rendering on a server for each request, with streaming and hydration.
- One boundary that shows a loading state for everything below it.
- An order for several loading regions, so that they appear one after the other.
- Holding the whole screen on its old values until new data has arrived.
- More than one router in a page.

If one of them decides whether you can use Thane, take the answer to be no. The nearest thing you can do today is on the page for each: [server rendering](/docs/recipes/server-rendering), [loading states](/docs/guide/loading-data#states), [micro-frontends](/docs/recipes/micro-frontends).

## Left out on purpose {#on-purpose}

These are decisions, with reasons, and asking again does not change them:

| Not in Thane | Because |
| --- | --- |
| JSX, or a file format of its own | A component is a plain `.ts` file: [design decisions](/docs/concepts/design-decisions#no-jsx) |
| A second way to write what has one already | One form to learn and to review: [one way](/docs/concepts/design-decisions#one-way) |
| Shadow DOM | Components belong to the ordinary document: [light DOM](/docs/concepts/design-decisions#light-dom) |
| Context, provide and inject | Shared state is a module: [shared state](/docs/guide/shared-state) |
| Code for older browsers | A build rewrites nothing: [browser support](/docs/reference/browser-support) |
| Several versions of Bun for one Thane | The app you build is the one that was tested: [one Bun](/docs/concepts/design-decisions#one-bun) |

## Before 1.0 {#before-1}

The version is below 1.0. Names and forms may still change, and [versioning](/docs/project/versioning) says how that is announced. What has to be true before a 1.0 is not written down anywhere yet.

Missing something that is not on this page? The [issue tracker](https://github.com/thanejs/thane/issues) is where to say so, with the app you wanted to write.
