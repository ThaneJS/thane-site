import { defineComponent, html, ref } from 'thane';

/** The first page of a visit leaves the focus to the browser */
let visited = false;

export const PageHeading = defineComponent<{ text: string }>(({ props }) => {
  const heading = ref<HTMLHeadingElement>();
  return {
    template: html`<h1 ${heading} tabindex="-1">${props.text}</h1>`,
    onMount: () => {
      // The router sets the scroll position itself
      if (visited) heading.el.focus({ preventScroll: true });
      visited = true;
    },
  };
});
