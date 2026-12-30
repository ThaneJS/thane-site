---
title: Render outside the parent
heading: Render outside the parent in Thane
description: Thane has no portal. The browser's top layer covers most uses of one, and mount() with a target covers the rest.
group: Overlays
order: 1140
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [portal, teleport, top layer, z-index, overflow hidden, stacking context]
comingFrom:
  react: "`createPortal(children, element)`."
  vue: "`<Teleport to=\"#actions\">`."
  svelte: "`mount(Component, { target })` in an `$effect`, or a portal action."
  solid: "`<Portal mount={element}>`."
  angular: "`DomPortalOutlet` and `Overlay` of the CDK."
related: [/docs/recipes/modal, /docs/recipes/dropdown, /docs/reference/mount, /docs/guide/lifecycle]
---

There are two reasons to want a portal, and they have different answers. The first is that something is cut off: a card hides what goes over its edge, or a neighbour lies on top. Open both panels and compare.

<Example id="render-outside-the-parent" />

## How it works {#how-it-works}

### Cut off, or covered: the top layer {#top-layer}

The two panels have the same parent and nearly the same styles. The first is in the card's own drawing, so `overflow: hidden` clips it. The second has the attribute `popover`, and an open popover is drawn in the browser's top layer. No `overflow`, `transform` or `z-index` of an ancestor reaches it there.

It has not moved in the document. The component's styles still apply, events still bubble up to the card, and it is taken away with the card. That is what a portal has to imitate. A `<dialog>` opened with `showModal()` is in the same layer.

### Another place on the page: `mount()` {#another-place}

The second reason is a place in the shell that the page fills: buttons in the top bar, a title in the breadcrumbs, a summary in the side panel.

<Example id="render-outside-the-parent-mount" />

The shell puts the element of its place in a store. The page follows that signal, mounts a component there, and unmounts it when it goes. A signal is needed because of the order: the shell's `onMount` may run after the page's setup, and the page has to wait for the element.

`paid` is passed as a signal, so both components read and write the same one. Values given to `mount()` stay as they were, because nobody runs that line again.

## Variations {#variations}

### When the shell can do it itself {#a-store-instead}

Often the page does not need to render elsewhere: it needs to say something. If the top bar always shows one title and at most one button, keep `{ title, action }` in a store and let the shell draw them. There is no element to wait for, and the shell keeps control of its look.

### A place outside the app {#outside-the-app}

`mount(Basket, { target })` takes any element, also one of a page that Thane did not make. [Into an existing page](/docs/migrate/into-an-existing-page) starts there.

## Pitfalls {#pitfalls}

**`mount()` in an effect without `untrack()`.** The setup of the mounted component runs inside your effect, and the effect then follows every signal that was read there. The buttons would be mounted again on each click, and lose the focus each time. `untrack()` around the call prevents it.

**Forgetting `onCleanup()`.** What you mounted by hand is not a child of the page, so it does not leave with it. Without the cleanup the bar keeps the buttons of an invoice that is closed.

**One place, one owner.** Unmounting empties the element, whatever else is in it. Give every use an element of its own.

**Styles stay with their component.** The rules of `Office` do not reach into `InvoiceActions`, wherever it is mounted. That is the same as for any child: see [styling a child](/docs/guide/styling).

## Accessibility {#accessibility}

Being drawn on top changes nothing for a screen reader, which goes by the order of the document. A popover right after its button is read right after it, and that is a good reason to leave it there.

What is mounted in the top bar comes before the page in the Tab order. Buttons that belong to the invoice are met before its heading, so their labels should make sense without it.
