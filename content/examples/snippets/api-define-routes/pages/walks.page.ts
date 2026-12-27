import { definePage, html } from 'thane';

const walks: Record<string, string> = {
  ridge: 'Nine miles along the ridge, and tea at the far end.',
  canal: 'Four flat miles by the canal. Bring something for the swans.',
};

export const WalksPage = definePage('/', () => html`<h1>Walks</h1><p>Every second Sunday, in any weather.</p>`);

export const WalkPage = definePage(
  '/walks/:id',
  ({ params }) => walks[params.id],
  ({ data, route }) => html`
    <h1>The ${route.params.id} walk</h1>
    <p>${data}</p>
  `,
);
