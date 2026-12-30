---
title: mount
heading: mount()
description: Puts a component, or a route table, into an element of the page and gives back a handle that removes it. An app calls it once.
group: API of thane
order: 208
since: 0.2.0
checked: 2026-12-27
errors: [THANE411]
related:
  - /docs/start/project-layout
  - /docs/reference/unmount
  - /docs/reference/define-routes
  - /docs/recipes/embed-in-a-page
  - /docs/recipes/scroll-restoration
---

<Signature of="mount" />

Nothing is on the screen until something is mounted. An app does it in its entry file, `src/main.ts`, with the component that holds everything else. A page that a server made can mount several, each into a place of its own.

## Parameters {#parameters}

| Parameter | Type | What it is |
| --- | --- | --- |
| `app` | `Component` or the result of `defineRoutes()` | What goes on the page. A route table alone is an app without a frame around its pages |
| `options` | an object | Optional. All of its members are too |

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `target` | `HTMLElement` | `document.body` | The element that becomes the component's own. No element is added around the content |
| `props` | an object | `{}` | The component's props. Not with a route table as the app |
| `routes` | the result of `defineRoutes()` | none | Starts the router. The pages go into the component's `<router-outlet>` |
| `scrollRestoration` | `boolean` or an object | `true` | What happens to the scroll position between pages. Only with routes |
| `transition` | `viewTransition` | none | How one page is exchanged for the next. Without it, at once. Only with routes |

`scrollRestoration: false` leaves the position alone. As an object it has these members:

| Member | Type | Default | What it does |
| --- | --- | --- | --- |
| `resetOnNavigate` | `boolean` | `true` | A new page starts at `left` and `top` |
| `restoreOnBackForward` | `boolean` | `true` | Back and forward return to where the page was left |
| `left`, `top` | `number` | `0` | The position a new page starts at, in pixels |
| `behavior` | `'auto'`, `'instant'` or `'smooth'` | `'auto'` | How the scroll gets there |

## Returns {#returns}

A `MountHandle`. `handle.root` is the element, and `handle.destroy()` takes everything away again. Most apps never need it.

## Example {#example}

<Example id="api-mount" />

The component's styles, its `:host` rule included, apply to the target. Here that is the `<body>`.

## Usage {#usage}

### Components in a page that exists {#existing-page}

Give each its own `target`. State in a module is shared between them, so the button in the article and the count in the header agree without knowing of each other.

<Example id="api-mount-target" />

### An app that is all pages {#routes-alone}

`mount(routes)` needs no component around it. The pages are mounted in the target itself. As soon as the pages share a header, write a component with a `<router-outlet>` and use `mount(Shell, { routes })`.

<Example id="api-mount-routes" />

### Tabs that are routes {#scroll}

A new page starts at the top, which is right for pages and wrong for tabs under a tall picture. Scroll down until the tabs are at the top edge and change them.

<Example id="api-mount-scroll" />

### Change pages with an animation {#transition}

`viewTransition` is a function of `thane/router` that is given and not called. An app that does not import it does not ship it.

<Example id="api-view-transition" />

## Caveats {#caveats}

- **The types do not check `props` here.** In a template, a missing prop is an error. Here any object will do, so read the props of a root component twice.
- **What the target holds already stays,** in front of the component's content, and goes with it in `destroy()`. Routes that are mounted alone replace it. An empty element is the usual target.
- **A second mount of routes is refused.** There is one address bar. During development it throws, and in production the second router does not start. Destroy the first handle before you mount again.
- **A shell needs an outlet.** Without a `<router-outlet>` in its template, the router looks for one in the page's HTML. When that has none either, `mount()` throws and removes the shell.
- **A prerendered page is replaced and not adopted.** `thane build --prod --prerender` writes the content into the HTML, and what `mount()` makes takes its place in one step.

## Common mistakes {#common-mistakes}

Two apps in one element would share its class and its content. The build warns when it sees two calls with the same target:

<Example id="thane411" />
