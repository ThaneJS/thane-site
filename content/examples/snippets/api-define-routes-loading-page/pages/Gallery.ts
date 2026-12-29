import { defineComponent, definePage, html } from 'thane';

const works = ['Boats at low tide', 'A cook with eels', 'The mayor, asleep'];

export const Entrance = defineComponent(
  () => html`
    <h1>The entrance</h1>
    <p><a href="/galleries/2">Gallery 2</a> or <a href="/galleries/3">gallery 3</a></p>
  `,
);

export const GalleryPage = definePage(
  '/galleries/:number',
  ({ params }): Promise<string> =>
    new Promise((resolve) => setTimeout(() => resolve(works[Number(params.number) - 1] ?? 'An empty wall'), 1500)),
  ({ data, route }) => html`
    <h1>Gallery ${route.params.number}</h1>
    <p><em>${data}</em>. <a href="/">The entrance</a></p>
  `,
);

export const NotFound = defineComponent(() => html`<p>That door is locked.</p>`);
