import { css, defineComponent, html, ref } from 'thane';

let heading: HTMLElement | null = null;

/** Moves the focus to the page's heading, when what had it is gone */
export const focusHeading = (): void => heading?.focus({ preventScroll: true });

/** Whether another page of the shop was shown before the one that is being made */
export const cameFromShop = (): boolean => heading !== null;

/**
 * The heading of a page. A page that is changed without a load leaves the focus on a link that is gone, and says
 * nothing to a screen reader: here the new page's heading takes the focus, and is read out. The first page of a visit
 * leaves the focus to the browser. The scroll position is the router's.
 */
// covers: DOM access: focus after a change of route [ref]
export const PageHeading = defineComponent<{ text: string }>(({ props }) => {
  const title = ref<HTMLHeadingElement>();
  return {
    template: html`<h1 ${title} tabindex="-1">${props.text}</h1>`,
    styles: css`
      :host {
        display: block;
        margin-bottom: 8px;
      }
      h1 {
        font-size: var(--heading-size, 2.5rem);
      }
    `,
    onMount: () => {
      const first = heading === null;
      heading = title.el;
      if (!first) focusHeading();
    },
  };
});
