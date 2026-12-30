---
title: Add a dark theme
heading: A dark theme in Thane
description: Follow the system, let the reader choose, remember the choice, and show no white flash while the app loads.
group: Styling
order: 1000
status: pattern
since: 0.2.0
checked: 2026-12-27
keywords: [dark mode, light mode, prefers-color-scheme, color-scheme, light-dark, theme toggle]
comingFrom:
  react: "`next-themes`, or a context with `useState` and a class on `<html>`."
  vue: "`useDark` and `useColorMode` from VueUse."
  svelte: "`mode-watcher`, or `$state` with a class on `<html>`."
  solid: "`createPrefersDark` of Solid Primitives with a signal and an effect."
  angular: "A root service with a signal, and an `effect()` that writes `document.documentElement`."
related: [/docs/guide/styling, /docs/recipes/save-on-the-device, /docs/recipes/reduced-motion, /docs/guide/shared-state]
---

Three choices are better than two: light, dark, and whatever the system says. The last one is where everybody starts. Change it here, or change your system's own setting while "system" is chosen.

<Example id="dark-theme" />

## How it works {#how-it-works}

**CSS has both colours in one line.** `light-dark(#fbf6ec, #1d1a16)` gives the first in a light scheme and the second in a dark one. The variables are on `:root`, and custom properties are inherited, so every component of the app reads the same `--paper` and `--text`.

**`color-scheme` decides which it is.** With `light dark` the browser follows the system. With `light` or `dark` alone it does not. The same property makes the scrollbars, checkboxes and fields fit.

**A store holds the choice.** `theme` starts from `localStorage`. One `effect()` in the module writes the choice to the page and saves it again. Whatever is in the storage is compared with the two words that mean something, as an older version of your app may have left another.

No component is drawn again when the theme changes. One style on `<html>` is written, and the browser does the rest.

## Variations {#variations}

### Without a flash {#without-a-flash}

The app sets the theme when its script runs. Before that, someone who chose dark sees a white page for a moment. Two things in the head of `index.html` prevent it:

```html title="index.html"
<meta name="color-scheme" content="light dark" />
<script>
  {
    const saved = localStorage.getItem('tea-theme');
    if (saved === 'light' || saved === 'dark') document.documentElement.style.colorScheme = saved;
  }
</script>
```

The `<meta>` makes the empty page follow the system, and the script puts the reader's own choice above it. It is a plain script on purpose: a module waits until the page has been read. If your site has a Content-Security-Policy, [allow its hash](/docs/recipes/content-security-policy).

### A class instead {#a-class}

`light-dark()` takes colours only. For another picture or a heavier shadow in the dark, write `document.documentElement.classList.toggle('dark', …)` in the effect. A component then reaches it with `:host-context(.dark)`:

```css
:host-context(.dark) .cover {
  filter: brightness(0.85);
}
```

### More themes than two {#more-themes}

Set a `data-theme` attribute, and give each theme its own block of variables: `:root[data-theme='sepia'] { --paper: #f4ecd8; }`. The components do not change.

## Pitfalls {#pitfalls}

- **Older browsers.** `light-dark()` came with Chrome 123, Firefox 120 and Safari 17.5, says [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark). Thane's apps run in versions a little older than that, where the colours would be missing. If you have such visitors, set the variables under `@media (prefers-color-scheme: dark)` and a class.
- **Colours in components.** A `#fff` in a component's stylesheet stays white in the dark. Keep every colour in a variable, and let the theme be the one place that knows values.
- **Two tabs.** A change in one tab does not reach the other. Listen for the `storage` event of the window if that matters: `theme(…)` with the new value is all it takes.

## Accessibility {#accessibility}

The choice is a group of radio buttons in a `<fieldset>`, so the arrow keys work and a screen reader says "System, 1 of 3". A button with a moon says neither what is on nor what comes next.

Check the contrast in both themes. A brand colour that is fine on white is often too dark on black, and that is why `--leaf` has two values.
