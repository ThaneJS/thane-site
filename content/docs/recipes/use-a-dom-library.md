---
title: Use a library that draws by itself
heading: Use a DOM library in Thane
description: Give a chart, a map or an editor one element, tell it when the data changes, and destroy it with the component. Three lines in onMount.
group: Working with other code
order: 1900
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`useRef` for the element, and a `useEffect` that returns the cleanup."
  vue: "A template `ref` with `onMounted`, `watch` and `onBeforeUnmount`."
  svelte: "An `{@attach}` function or a `use:` action, with its cleanup."
  solid: "A `ref`, with `createEffect` and `onCleanup`."
  angular: "`viewChild` for the element, with `afterNextRender`, `effect` and `DestroyRef`."
related: [/docs/guide/element-refs, /docs/guide/lifecycle, /docs/guide/effects, /docs/recipes/custom-elements]
---

Charts, maps, code editors and date pickers from the last fifteen years have one interface in common. They want an element, they fill it, and from then on nobody else may touch what is inside. That fits a Thane component well, as Thane only changes the places of a template that you bound.

<Example id="use-a-dom-library" />

`services/BarChart.ts` stands in for the library, with a canvas that it adds, sizes and removes by itself. Hide the chart and it is destroyed, together with the observer that watched its size.

## How it works {#how-it-works}

Everything is in `VisitsChart`, and the rest of the app sees a component with one prop.

1. **An empty element with a `ref()`.** The template has nothing between the tags of the `<div>`. Thane puts nothing there either, so the library can do what it likes with it.
2. **The start is in `onMount`.** That is the first moment when `place.el` is an element, and it is in the document, so a library can measure it. In the setup it is still `null`.
3. **An `effect()` passes the data on.** It runs at once, which is the first drawing, and again when `props.visits` changes. The chart is told the new numbers and keeps its element, its zoom and its animation.
4. **`onCleanup()` ends it.** Libraries add listeners and timers that the browser does not remove with an element. Look for a method called `destroy`, `dispose`, `remove` or `unmount`.

The effect belongs to the component because it is created in `onMount`. It stops with it, and nobody has to dispose it.

## Variations {#variations}

### The library reports something {#events-from-the-library}

A map knows when somebody moved it. Hand its callback a function that writes a signal, or that calls a prop such as `onMove`:

```ts unchecked="a part of a component, for a library that is not installed here"
map.on('moveend', () => props.onMove(map.getCenter()));
```

If the parent then sends the same position back as a prop, the effect tells the map to go where it is already. Most libraries ignore that. For one that does not, compare before you call it.

### A library that arrives late {#load-late}

A chart library can be larger than the rest of the app. Import it in `onMount`, and the page is there before it:

```ts unchecked="a part of a component, for a library that is not installed here"
onMount: async () => {
  const { createChart } = await import('some-charts');
  if (gone) return;
  chart = createChart(place.el);
};
```

After the `await` the component may have left, so it notes that in an `onCleanup()` that the setup registers. `onCleanup()` and `effect()` have to be called before the first `await`. Easier to get right is a parent that imports the whole component with the library in it: [load code on demand](/docs/recipes/load-code-on-demand).

### A library that only reads {#a-function}

For one that formats dates or parses Markdown, none of this is needed. Import its function and call it in the template or in a `computed()`.

## Pitfalls {#pitfalls}

- **Do not start it again for new data.** `createBarChart()` inside the effect makes a chart for each change, one on top of the other.
- **Do not bind inside its element.** A `${…}` in the `<div>` and a library that empties the `<div>` get in each other's way.
- **Do not copy its state into signals** without a reason. The editor knows its text. Ask it when you save.
- **A library for another framework is not one of these.** A React component needs React to run. Look for the plain version of the same library, which many have under a name with `-core` or `-js`.

## Accessibility {#accessibility}

A canvas is empty to a screen reader. Here the element has `role="img"` and a label with the numbers in it. For more than a few values, put them in a table beside the chart, which people who can see it like as well.
