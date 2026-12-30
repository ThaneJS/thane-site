---
title: Element references
description: A ref gives your code the real element, for focus, a canvas, a measurement or another library. When it is there, and how it works in a list.
group: Templates
order: 150
status: built-in
since: 0.3.0
checked: 2026-12-27
errors: [THANE016]
keywords: [useRef, viewChild, bind:this, focus an input, DOM access]
comingFrom:
  react: "`useRef()`, with `.el` in place of `.current`. There are no callback refs and no `forwardRef`."
  vue: "A template ref, or `useTemplateRef()`. The variable goes into the tag, and not a string."
  svelte: "`bind:this={input}`, or an action or attachment for work on an element."
  solid: "`ref={input}`. The callback form has no equivalent."
  angular: "`viewChild()` or `@ViewChild` with a template variable such as `#field`."
do:
  - "Use a ref for what only the element can do: `focus()`, `select()`, a canvas, a size."
  - "Read `.el` in `onMount` or in a handler."
  - "Give each row a component with a ref of its own, when rows need one."
dont:
  - "Look for your own elements with `document.querySelector()`."
  - "Read `.el` in the setup, where the elements do not exist yet."
  - "Set a text, a class or an attribute through a ref. That is a `${…}` in the template."
  - "Place one ref on every row of a `repeat()`."
related: [/docs/recipes/manage-focus, /docs/recipes/use-a-dom-library, /docs/guide/lifecycle, /docs/reference/ref]
---

Some things cannot be said in a template: put the cursor here, draw this line, how wide is that box. For those you need the element itself. A ref is a name that you place in the tag, and whose `.el` is the element.

<Example id="element-refs" />

Check a ticket with Enter or with the button. Either way the field is empty afterwards and the cursor is back in it, ready for the next one.

## Make one, place it, read it {#three-steps}

| Line | What it does |
| --- | --- |
| `const field = ref<HTMLInputElement>()` | Makes the ref, and says which kind of element it will hold |
| `<input ${field} />` | Places it, alone in the tag and without a name |
| `field.el` | Is the element |

The type is yours to give, and the check compares it with the tag. From then on `field.el.` completes what an input can do, and `field.el.getContext()` does not compile.

## When the element is there {#when-it-is-there}

The setup runs before any element exists, so `.el` has nothing to give there. It is set by the time `onMount` runs, and in every handler. This is where work on an element belongs:

<Example id="element-refs-canvas" />

`draw` needs the canvas, and it has to run again when the slider moves. The effect is made in `onMount`, so the canvas is there for its first run. It follows `range()` from then on.

## In a branch that comes and goes {#in-a-branch}

An element inside `when()` exists while its branch shows. Outside that time `.el` is `null`:

<Example id="element-refs-hidden" />

The order of the two lines in `edit` is what makes this work. A write to a signal changes the page before the next line runs, so the field is there to be selected. There is nothing to wait for, such as `nextTick()` or `flushSync()` in other frameworks.

## In a list {#in-a-list}

A ref names one element, and a row is drawn once for each item. Where rows need to reach their own elements, make the row a component. Each instance then has its own ref:

<Example id="element-refs-row" />

## Common mistakes {#common-mistakes}

Placed on the row of a list, one ref would have to hold many elements. Most of the time it was there to change a class or a text, and that needs no ref at all:

<Example id="element-refs-in-a-row" />

A type that does not match the tag would promise methods that the element does not have:

<Example id="element-refs-wrong-type" />

## Limits {#limits}

- **A parent cannot place its ref in a child's tag.** A ref passed as a prop and written into the child's `<input>` is `THANE016`. Let the child hold the ref, and act on a signal prop or in its own `onMount`.
- **The type does not say `null`.** `.el` is typed as the element, also at the times when it is `null`. Reading it too early is found when it runs and not by the check.
- **No callback.** A ref does not tell you when its element arrives. For an element in a branch, make the branch a component and use its `onMount`.
