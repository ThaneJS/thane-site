import { definePage, html, repeat, when } from 'thane';
import { href } from 'thane/router';
import { bikes } from '../models/Bikes.js';

export const BikesPage = definePage('/bikes', ({ route }) => {
  const { sort, electric, page } = route.search;
  const found = bikes
    .filter((bike) => !electric || bike.electric)
    .toSorted((a, b) => (sort === 'year' ? b.year - a.year : a.price - b.price));

  return html`
    <h1>Second-hand bicycles</h1>
    <p>
      Sorted by ${sort}: <a href=${href('/bikes', { electric, sort: 'price' })}>price</a>,
      <a href=${href('/bikes', { electric, sort: 'year' })}>year</a>.
      <a href=${href('/bikes', { sort, electric: !electric })}>${electric ? 'All kinds' : 'Electric only'}</a>
    </p>
    <ul>
      ${repeat(
        found.slice(page * 3 - 3, page * 3),
        (bike) => html`<li>${bike.name}, ${bike.year}: £${bike.price}</li>`,
        { key: 'name' },
      )}
    </ul>
    ${when(
      found.length > page * 3,
      html`<p><a href=${href('/bikes', { sort, electric, page: page + 1 })}>Page ${page + 1}</a></p>`,
    )}
    <p><code>${route.path}${location.search}</code></p>
  `;
});
