import { definePage, html } from 'thane';

export const WalkPage = definePage(
  '/walks/:id',
  ({ route }) => html`<h1>Walk: ${route.params.id}</h1><p>Six miles.</p>`,
);
