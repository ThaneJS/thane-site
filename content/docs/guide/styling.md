---
title: Styling
heading: Styling components
description: "Styles that belong to one component: how far a rule reaches, the component's own element, styling a child, CSS files, global styles and values from state."
group: Look
order: 220
status: built-in
since: 0.2.0
checked: 2026-12-27
errors: [THANE438, THANE013]
keywords: [scoped css, css modules, styled-components, ":host", adoptedStyleSheets, css variables]
comingFrom:
  react: "CSS Modules or `styled-components`, without class names from a `styles` object: a selector is written as it is."
  vue: "`<style scoped>`. `:host` is the component's own element, and `:deep()` is not needed."
  svelte: "The `<style>` block. Rules reach into child components without `:global()`."
  solid: "CSS Modules or `solid-styled-components`."
  angular: "`styles` with emulated encapsulation. `:host` is the same, and `::ng-deep` is not needed."
do:
  - "Give a component `:host { display: block; }` when it is meant to be a box."
  - "Style a child from outside by its element, `price-tag { … }`, or by a variable that it reads."
  - "Put colours and spacing into variables on `:root` with `registerGlobalStyles()`."
  - "Pass a changing value as a custom property: `style=\"--level: ${level()}%\"`."
dont:
  - "Write a `${…}` that follows a signal into `css`. It is read once."
  - "Use the class `._price-tag` that you see in the inspector."
  - "Write `@import` in a component's styles."
  - "Expect a wall between parent and child. There is no shadow root."
related: [/docs/guide/classes-and-styles, /docs/recipes/dark-theme, /docs/recipes/utility-css, /docs/recipes/animate-with-css, /docs/reference/css]
---

A stylesheet for a whole app grows until nobody dares to delete a rule, since it could belong to anything. Styles that are written with a component belong to it. You find them where its markup is, and delete them with it.

<Example id="styling" />

The rule for `p` is about the paragraphs of this sign. A paragraph beside it is not green, and no class name had to be invented to prevent it.

## How far a rule reaches {#reach}

The build puts the component's own class in front of each selector. In the browser, `p { … }` of `PlatformSign` is `._platform-sign p { … }`. That is all there is to it, and three things follow:

- A rule never reaches out of its component, to a parent or to a neighbour.
- A rule does reach in, to the components inside. A `p` of the parent is a `p` in the child as well.
- Variables, fonts and colours are inherited, as they are in any page.

The second is a choice with two sides. Styling the content of a child takes no trick, and a broad selector in a parent touches more than you may want. Use a class where you mean one thing, and an element name where you mean them all.

You can nest rules with `&`, as the first example does. The browsers that Thane builds for all know it.

## The component's own element {#host}

Every component has an element, named after it, and `:host` is that element. It starts out inline, because a browser does not know the tag. Padding and width then look wrong until you give it a `display`. As a whole row of a list it is a block from the start, and `:host { display: … }` changes that too.

`:host(.wide)` matches when the element has that class. `:host-context(.dark)` matches when something further out has it, such as a theme class on the `<body>`.

## Style a child from outside {#from-outside}

A parent has two ways to change how a child looks:

<Example id="styling-from-a-parent" />

`price-tag { … }` addresses the child's element, like any other element in the template. It suits margins and places in a grid, which are the parent's business.

The variable is an offer that the child makes. It reads `--price-back` and names what it uses when nobody sets it. That suits what belongs to the child, such as its colours, and it goes on working when the child's markup changes.

## Styles in a file of their own {#css-files}

Move the styles into a `.css` file when they get long, or when your editor helps you more there. They are scoped in the same way:

<Example id="styling-css-file" />

The import gives a text, which goes into `styles`. While `thane dev` runs, a change to either form is swapped into the open page, and the component keeps its state.

## Styles for the whole page {#global}

Resets, fonts and the values that everything shares belong to no component. `registerGlobalStyles()` takes them, once, in the entry file:

<Example id="styling-global" />

These are not scoped. A stylesheet linked in `index.html` does the same job. Take that one for a font service, or for a CSS framework that comes as a file.

## Styles that follow state {#follow-state}

For a state with a name there is a class, `class:late=${late()}`, as in the first example. For a number, set a custom property on the element and let the stylesheet work with it:

<Example id="styling-custom-property" />

The rule is written once and stays as it is. Only the property on the element changes. [Classes and styles](/docs/guide/classes-and-styles) has every form of both.

## Common mistakes {#common-mistakes}

In the browser's inspector you see `class="_notice-card"` on the component's element. It is the build's own name, and a production build shortens it, so a rule for it would work until you publish:

<Example id="styling-build-class" />

The name of the element, `<notice-card>`, is safe to use. A production build shortens it as well, but not when a stylesheet or a string of your own has that name in it.

The other mistake gives no error: a value that is read into the styles.

```ts unchecked="the wrong way, which builds and does not follow the signal"
styles: css`
  .glass { height: ${level()}px; }
`
```

A stylesheet is made once for all instances of a component, when the first one appears. What the signal says later changes nothing. The custom property is the way to do it.

## Limits {#limits}

- **There is no isolation from the page.** A global rule for `button` reaches the buttons of your components too.
- **`@import` is removed,** and the build prints a warning. Link such a file in `index.html`.
- **A `${…}` in `css` costs a little.** The build can then not scope the text beforehand, and the app carries the code that does. Constants are better written out, or held in variables.
- **No preprocessor.** Sass and Less are not built in. Write their output to a `.css` file, and import that.
