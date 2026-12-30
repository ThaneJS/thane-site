---
title: Component
description: The type of what defineComponent() returns. Write it for a function that takes any component, and for a component that contains itself.
group: Types of thane
order: 335
since: 0.3.0
checked: 2026-12-27
errors: []
related:
  - /docs/reference/define-component
  - /docs/recipes/recursive-components
  - /docs/recipes/dynamic-components
  - /docs/reference/renamed-apis
---

<Signature of="Component" />

TypeScript works this type out for you, so most apps never write it. Two situations need it by name: a function that receives a component, and a component whose own setup mentions it.

## What it is {#what-it-is}

| Part | What it is |
| --- | --- |
| `P` | The type of the props |
| the parameter | The props. It may be left out when every prop is optional, or when there are none |
| the result | A piece of a template, which belongs between `${` and `}` in an `html` template |

A value of this type goes into a template with its call, and to `mount()` or `defineRoutes()` without it. A page made by `definePage()` is a `Page` and not a `Component`, since only the router can give it a route.

## Example {#example}

A reply can have replies. `Replies` appears in its own setup, and TypeScript cannot work out a type from a value that is still being made: it reports TS7022. Written on the constant, the type is known before the setup is read.

<Example id="api-component" />

## Usage {#usage}

### A function that takes any component {#any-component}

One dialog for the whole app takes a component and the props that belong to it. Because `P` ties the two together, a missing `holder` is an error at the call.

<Example id="api-component-dialog" />

## Caveats {#caveats}

- **What the call gives has nothing to read.** It is a `Fragment` and not an element, so it cannot be measured, moved or styled from outside.
- **It is not a class.** There is no instance to get hold of. What a parent needs from a child travels through props: a signal both hold, or a function the child calls.
- **In 0.2.0 it was called `ComponentHTMLSelector`.**
