import { definePage, html } from 'thane';

export const TeaPage = definePage(
  '/teas/:id',
  ({ route }) => html`
    <h1>${route.params.id}</h1>
    <p><a href="/">All teas</a></p>
  `,
);
