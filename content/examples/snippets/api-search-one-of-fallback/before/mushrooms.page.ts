import { definePage, html, repeat } from 'thane';

const found = [
  { name: 'Parasol', season: 'August' },
  { name: 'Chanterelle', season: 'June' },
];

export const MushroomsPage = definePage('/', ({ route }) => {
  const by = route.search.sort;
  const sorted = found.toSorted((a, b) => a[by].localeCompare(b[by]));
  return html`
    <h1>By ${by}</h1>
    <ul>
      ${repeat(sorted, (one) => html`<li>${one.name}, from ${one.season}</li>`)}
    </ul>
  `;
});
