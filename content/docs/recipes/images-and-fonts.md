---
title: Images, icons and fonts
heading: Show images and icons, and load fonts in Thane
description: Pictures that keep their room, icons that take the colour of the text, and a font from your own site. Plain HTML and CSS do the work.
group: Tooling
order: 1720
status: pattern
since: 0.3.0
checked: 2026-12-27
comingFrom:
  react: "`next/image` and `next/font` in Next.js. In Vite the same HTML as here, and SVGR for icons."
  vue: "`<NuxtImg>` and `@nuxt/fonts` in Nuxt. In Vite the same HTML as here."
  svelte: "`<enhanced:img>` from `@sveltejs/enhanced-img`, or the same HTML as here."
  solid: "The same HTML as here, with icons as components."
  angular: "`NgOptimizedImage` with `ngSrc` and `priority`."
related: [/docs/recipes/static-assets, /docs/guide/styling, /docs/guide/performance, /docs/recipes/link-preview-images]
---

Thane has no image component and no font loader. A template is HTML, and HTML has had the attributes for this for years. What is left to do is to use them, and to make the smaller files with a tool of your choice.

<Example id="images-and-fonts" />

## How it works {#how-it-works}

### An icon is a component {#icons}

`CupIcon` holds the drawing in its template. `currentColor` is the colour of the text around it, and `1.2em` follows the size of that text. The one in the heading is blue and larger, and no prop says so. The drawing is part of the script, and appears together with the button instead of a moment later.

### A picture has its size in the HTML {#pictures}

<Example id="images-and-fonts-photo" codeOnly />

- **`width` and `height`** are the size of the file. The browser keeps that much room before the picture is there, so the text below does not jump. The stylesheet may scale it: with `width: 100%` and `height: auto` the proportion stays.
- **`srcset` and `sizes`** offer two files. A phone takes the one of 800 pixels.
- **`fetchpriority="high"`** is for the one picture that a visitor sees first. **`loading="lazy"`** is for those further down, which are fetched when they come near.

### A font is a rule in a global stylesheet {#fonts}

The file goes in `public/fonts`. `@font-face` is about the whole page, so it belongs in [`registerGlobalStyles()`](/docs/reference/register-global-styles) and not in a component's styles:

<Example id="images-and-fonts-font" codeOnly />

`font-display: swap` shows the text in a system font until yours has arrived. To have it arrive sooner, tell the browser about it in the page itself:

```html title="index.html"
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin />
```

## Variations {#variations}

### Many icons {#many-icons}

Forty icons as forty components are forty drawings in the script. Put them in one SVG file with a `<symbol>` each, and show one with `<use href="/assets/icons.svg#cup">`. The file is loaded once and kept, and `currentColor` still works.

### A picture that a prop names {#from-a-prop}

`src="/assets/teas/${props.id}.webp"` follows the prop, like any other attribute. When the picture changes, the old one stays until the new one has loaded.

## Pitfalls {#pitfalls}

- **`loading="lazy"` on the first picture makes it later.** The browser then waits for the layout before it asks for the file.
- **`crossorigin` is needed on the preload** of a font, also from your own site. Without it the browser fetches the file twice.
- **Nothing resizes a picture for you.** A photo of 6 MB from a camera is copied into the output as it is. Make a WebP or AVIF of the size you show, with a script of your own or by hand.

## Accessibility {#accessibility}

An icon beside a word is decoration, and `aria-hidden="true"` keeps it quiet. An icon that is alone in a button needs a name on the button, such as `aria-label="Search"`. Give a photo an `alt` that says what it shows, and a picture that adds nothing an empty one: `alt=""`.
