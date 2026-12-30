import { definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const ferries = [
  { from: 'Split', to: 'Hvar', leaves: '08:30', price: 28, cars: true },
  { from: 'Kiel', to: 'Göteborg', leaves: '18:45', price: 74, cars: true },
  { from: 'Naples', to: 'Capri', leaves: '09:10', price: 23, cars: false },
];
const addressOf = (from: string, to: string) => href('/ferries/:from/:to', { from, to });

export const FerriesPage = definePage('/', ({ route }) => {
  const { sort, cars, most } = route.search;
  const shown = ferries
    .filter((ferry) => ferry.price <= most && (ferry.cars || !cars))
    .toSorted((a, b) => (sort === 'price' ? a.price - b.price : a.leaves.localeCompare(b.leaves)));

  return html`
    <h1>Ferries, sorted by ${sort}</h1>
    <ul>
      ${repeat(
        shown,
        (one) => html`
          <li><a href=${addressOf(one.from, one.to)}>${one.from} to ${one.to}</a>, ${one.leaves}, ${one.price} €</li>
        `,
      )}
    </ul>
  `;
});

export const FerryPage = definePage(
  '/ferries/:from/:to',
  ({ route }) => html`
    <h1>${route.params.from} to ${route.params.to}</h1>
    <p>The address is ${route.path}</p>
  `,
);
