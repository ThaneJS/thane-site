import { css, definePage, html } from 'thane';
import { PageHeading } from '../ui/page-heading.component.js';

/** An address that no route has, and a piece or an order that does not exist: a load that gives `null` comes here too */
// covers: Routing: a not-found route [definePage]
export const NotFoundPage = definePage('notFound', ({ route }) => ({
  template: html`
    ${PageHeading({ text: 'There is no page here' })}
    <p>Nothing is at <code>${route.path}</code>. <a href="/">Go to the shop</a></p>
  `,
  styles: css`
    code {
      overflow-wrap: anywhere;
    }
  `,
}));
