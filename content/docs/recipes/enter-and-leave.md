---
title: Animate items that come and go
heading: Enter and leave animations in Thane
description: What is added can animate by itself. What is removed has to wait for its animation, and a small list of leaving rows makes it wait.
group: Styling
order: 1030
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [exit animation, mount animation, transition group, starting-style, list animation, fade out]
comingFrom:
  react: "`<AnimatePresence>` of Motion, or `<TransitionGroup>` of React Transition Group."
  vue: "`<Transition>` and `<TransitionGroup>`."
  svelte: "`transition:fade`, `in:`, `out:` and `animate:flip`."
  solid: "`<Transition>` and `<TransitionGroup>` of `solid-transition-group`."
  angular: "`animate.enter` and `animate.leave`, or `:enter` and `:leave` of `@angular/animations`."
related: [/docs/recipes/animate-with-css, /docs/recipes/page-transitions, /docs/recipes/reduced-motion, /docs/guide/lists]
---

A new row can slide in without help. A row that is deleted is gone in the same moment, and nothing is left to fade. Add a note and remove one:

<Example id="enter-and-leave" />

## How it works {#how-it-works}

**Coming in is CSS.** A `@keyframes` animation runs when an element is added to the page. The keys see to it that only the new row is added. The others move down, and do not play again.

**Going out takes two steps.** "Remove" does not touch `notes`. It puts the id in `leaving`, and the row gets the class with the other animation. When that is over, `animationend` fires on the row, and `ended` takes the note out of both lists.

**One event, two animations.** `animationend` also fires when a row has come in. `ended` looks in `leaving` first, and lets those rows stay.

Until then the note is still in the list, and code that saves or counts the notes at that moment counts it. If that matters, count what is not in `leaving`.

## Variations {#variations}

### Let the browser compare {#view-transition}

A view transition needs no second list and no event. You change the page inside a function, and the browser animates from the picture before to the picture after:

<Example id="enter-and-leave-view-transition" />

Rows that stay slide to their new places too, which the first way does not do. In return it covers the whole page for its duration, and only one runs at a time. It suits a filter or a new order better than a row that is removed every second. Browsers without it change the list at once.

### From nothing, without keyframes {#starting-style}

`@starting-style` gives a transition somewhere to begin when an element is added:

```css
.panel {
  transition: opacity 160ms;

  @starting-style {
    opacity: 0;
  }
}
```

It is nested in the rule here. The [modal](/docs/recipes/modal) uses it. MDN has it from Chrome 117, Safari 17.5 and Firefox 129, and before that the element is there at once.

### One thing that is shown by `when()` {#with-when}

For a panel, `leaving` is a single signal with `true` or `false`. The button that closes sets it, and `@animationend` on the panel clears both that and the signal of the `when()`.

## Pitfalls {#pitfalls}

**An animation that never ends.** If the class has no animation, `animationend` does not come, and the row stays for good. It happens when a global rule for reduced motion says `animation: none`. The example keeps a fade there, and drops only the sliding.

**Events from inside the row.** `animationend` bubbles. When something in the row has an animation of its own, write `@animationend.self`.

**No key.** Without `{ key: 'id' }` rows are matched by their position. Taking away the first of five would animate the last.

## Accessibility {#accessibility}

The button that was pressed leaves with its row. The focus goes to the field at once, and not when the animation is over, so nobody waits for it. In a list without a field, the heading or the next row is the place: [manage focus](/docs/recipes/manage-focus).

With reduced motion the sliding is replaced by `--slide: 0`, and the fade of a fifth of a second remains.
