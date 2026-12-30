---
title: Use utility CSS
heading: Utility CSS in Thane
description: Class names in a template are plain text, so a utility stylesheet works as it is. How to bring in the file a tool writes, and which class names need care.
group: Styling
order: 1010
status: pattern
since: 0.3.0
checked: 2026-12-27
keywords: [Tailwind, UnoCSS, atomic css, utility classes, global stylesheet]
comingFrom:
  react: "`className=\"flex gap-4\"`, with a utility framework as a plugin of the bundler."
  vue: "`class=\"flex gap-4\"`, with a plugin of Vite."
  svelte: "`class=\"flex gap-4\"`, with a plugin of Vite."
  solid: "`class=\"flex gap-4\"`, with a plugin of Vite."
  angular: "`class=\"flex gap-4\"`, with a PostCSS plugin."
related: [/docs/guide/styling, /docs/guide/classes-and-styles, /docs/recipes/static-assets, /docs/recipes/dark-theme]
---

`class="flex items-center gap-4"` needs nothing from Thane. The styles of a component are scoped to it, and a stylesheet of the page is not, so its classes reach into every template.

<Example id="utility-css" />

## How it works {#how-it-works}

In the example the stylesheet is twelve small rules, written by hand and handed over with `registerGlobalStyles()`. A real one is usually written by a tool that reads your source and makes a rule for each class name it finds.

Such a tool runs beside Thane and not inside it, because Thane's build takes no plugins. Let it write into the public folder:

1. Point the tool at your sources. Thane's templates are in `.ts` files, so `src/**/*.ts` has to be in its list.
2. Have it write `public/utilities.css`. Files of the [public folder](/docs/recipes/static-assets) go to the root of the site as they are.
3. Link the file in the head of the page:

```html title="index.html"
<link rel="stylesheet" href="/utilities.css" />
```

While you work, two commands run side by side: the tool in its watch mode, and `thane dev`. When the tool has written the file again, `thane dev` copies it and reloads the page. For a release, run the tool first and `thane build --prod` after it.

## Variations {#variations}

### Import it in the entry {#import-it}

`import utilities from './utilities.css'` with `registerGlobalStyles(utilities)` puts the rules into the script, as in the example. That is one file less, and the styles arrive with the app. With the `<link>` the browser fetches both at the same time, and can keep the stylesheet when only your code has changed.

### Both kinds of styles {#both}

Utilities do the spacing, and a component's own `css` does what is particular to it: a grid, a hover, an animation. Where both set the same property, the component's rule wins as a rule. It has the class of its component in the selector as well, and so counts for more.

## Pitfalls {#pitfalls}

**A class name in pieces.** A tool that reads text cannot find `` class="p-${size()}" ``. Write whole names and choose between them: `class=${size() === 'large' ? 'p-8' : 'p-4'}`.

**The name after `class:`.** `class:opacity-50=${used()}` is fine for Thane. A scanner may take `class:opacity-50` for one word, and then there is no rule for it. Try one with your tool, and use `class=${…}` if it is passed over.

**Names with a slash or a bracket.** `class:w-1/2=${…}` does not set the class `w-1/2`. The name loses its slash on the way, and nothing warns you. Square brackets go the same way, while a colon or a dot is fine: `class:hover:underline`. Write the others in the value: `class=${half() ? 'w-1/2' : 'w-full'}`.

**`class=${…}` and `class:` on one element.** The first writes the whole attribute and would wipe out what the second set. The build refuses the pair: [classes and styles](/docs/guide/classes-and-styles#common-mistakes) shows the message.

**A reset for the whole page.** Many utility stylesheets begin by taking the margins and sizes off headings, lists and buttons. That also changes components you did not write with it in mind. Look at every page once after you add it.
