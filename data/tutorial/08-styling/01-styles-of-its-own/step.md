---
title: Styles of its own
description: Draw the card, without touching a heading or a link anywhere else.
learned: "The `styles` of a component apply inside it alone. `:host` is the element that the component stands in."
open: components/TeaCard.ts
---

The shop has worn the plain look of this page until now. Give the card a frame.

A component that has more than a template returns an object. Put the `html` under `template`, and a `css` text beside it:

```ts unchecked="a part of the answer"
return {
  template: html`…`,
  styles: css`
    :host {
      display: block;
      padding: 16px;
      border: 1px solid light-dark(#cfdcd4, #2d4739);
      border-radius: 12px;
    }
    h2 {
      margin: 0;
    }
    a {
      text-decoration: none;
    }
    button {
      margin: 0 8px 8px 0;
    }
  `,
};
```

`:host` is `<tea-card>`, the element around the template. The browser does not know an element of that name and draws it
in the line of the text, like a `<span>`, which is why it says `display: block`.

The buttons need their margin, because Thane leaves out a line break between two elements. It is the layout of your file,
and a gap on the page is the work of CSS.

The rule for `a` looks like it would reach every link in the shop. Open a tea: "All teas" is still underlined there.
