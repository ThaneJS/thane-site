---
title: ComponentContext
description: The type of what a component's setup is given. It holds the props and the component's own element, and helpers take it as a parameter.
group: Types of thane
order: 338
since: 0.2.0
checked: 2026-12-27
errors: [THANE417]
related:
  - /docs/reference/define-component
  - /docs/reference/page-context
  - /docs/guide/lifecycle
  - /docs/guide/element-refs
---

<Signature of="ComponentContext" />

Every setup receives one, and most take it apart on the spot: `({ props }) => …`. The type is for the code you move out of a setup, such as a function that watches the component's element and cleans up after itself.

## Members {#members}

| Member | Type | What it is |
| --- | --- | --- |
| `props` | `Readonly<P>` | The props. Each read gives the present value, so read them where they are shown |
| `root` | `HTMLElement` | The component's own element, the `<seat-row>` of a `SeatRow` |

`P` may be left out. `ComponentContext` alone fits any component, and is what a helper wants that has no business with the props.

## Example {#example}

<Example id="api-component-context" />

`widthOf()` is called in the setup of each row. The observer it starts belongs to that row, and `onCleanup()` ends it when the row goes.

## Caveats {#caveats}

- **`root` is not on the page during setup.** It has no size and no parent yet. Measure in `onMount`, or with an observer as in the example, which reports once the element is there.
- **Props cannot be written.** An assignment to one is a type error. A prop that both sides change is a `Signal`.
- **Taking a prop out of the object reads it once.** `const { name } = props` keeps the first name, and `THANE417` says so.
- **A page gets something else.** In `definePage()` it is a `PageContext`, with `route` in the place of `props`.
