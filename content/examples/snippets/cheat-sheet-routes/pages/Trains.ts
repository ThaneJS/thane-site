import { definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';

const trains = [
  { id: 'b42', time: '10:42', town: 'Bristol' },
  { id: 'y05', time: '11:05', town: 'York' },
  { id: 'e17', time: '11:17', town: 'Exeter' },
];

export const TrainsPage = definePage('/', ({ route }) => {
  const by = route.search.sort;
  const sorted = [...trains].sort((a, b) => a[by].localeCompare(b[by]));
  return html`
    <h1>By ${by}</h1>
    <ul>
      ${repeat(
        sorted,
        (train) => html`<li><a href=${href('/trains/:id', { id: train.id })}>${train.time} ${train.town}</a></li>`,
        {
          key: 'id',
        },
      )}
    </ul>
  `;
});

// The load runs first, and the page on screen stays until it is done. Nothing found shows the notFound page
export const TrainPage = definePage(
  '/trains/:id',
  async ({ params }) => trains.find((train) => train.id === params.id),
  ({ data }) => {
    setMeta({ title: data.town });
    return html`<h1>The ${data.time} to ${data.town}</h1>`;
  },
);
