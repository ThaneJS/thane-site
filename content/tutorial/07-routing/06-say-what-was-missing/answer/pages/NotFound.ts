import { definePage, html } from 'thane';

export const NotFound = definePage(
  'notFound',
  ({ route }) => html`
    <h1>There is nothing at ${route.path}</h1>
    <p><a href="/">See our teas</a></p>
  `,
);
