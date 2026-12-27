import { defineComponent, definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const pieces = [
  { id: 'harbour', name: 'Harbour bowl' },
  { id: 'dune', name: 'Dune vase' },
];

export const WorkPage = defineComponent(
  () => html`
    <h1>Work</h1>
    <ul>
      ${repeat(pieces, (piece) => html`<li><a href=${href('/work/:id', { id: piece.id })}>${piece.name}</a></li>`, {
        key: 'id',
      })}
    </ul>
  `,
);

export const PiecePage = definePage('/work/:id', ({ route }) => {
  const piece = pieces.find((one) => one.id === route.params.id);
  return html`<h1>${piece?.name ?? 'No such piece'}</h1><p>Stoneware, fired twice.</p>`;
});
