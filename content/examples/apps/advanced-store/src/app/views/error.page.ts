import { css, definePage, html } from 'thane';
import { PageHeading } from '../ui/page-heading.component.js';

/**
 * Shown when a page's load, its guard or its script fails. `route.error` is what was thrown. The way back is a reload:
 * the address is the failed page's already, so a link to it or `navigate()` changes nothing.
 */
// covers: Routing: an error route [definePage]
export const ErrorPage = definePage('error', ({ route }) => {
  const message = route.error instanceof Error ? route.error.message : String(route.error);
  return {
    template: html`
      ${PageHeading({ text: 'This page did not load' })}
      <p role="alert">${message}.</p>
      <p class="next"><button @click=${location.reload()}>Try again</button> or <a href="/">go to the shop</a>.</p>
    `,
    styles: css`
      .next {
        margin-top: 16px;
      }
    `,
  };
});
