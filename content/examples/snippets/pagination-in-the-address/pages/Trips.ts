import { css, defineComponent, definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const trips = ['Lisbon', 'Porto', 'Ghent', 'Bruges', 'Aarhus', 'Bergen', 'Turku', 'Tartu', 'Riga', 'Gdańsk', 'Lviv'];
const SIZE = 4;
const pages = Array.from({ length: Math.ceil(trips.length / SIZE) }, (_, index) => index + 1);

/** Stands in for a request for one page */
const loadTrips = async (page: number): Promise<string[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return trips.slice((page - 1) * SIZE, page * SIZE);
};

export const TripsPage = definePage(
  '/',
  async ({ search }) => (pages.includes(search.page) ? loadTrips(search.page) : null),
  ({ data, route }) => ({
    template: html`
      <h1>Trips by train</h1>
      <ul>
        ${repeat(data, (trip) => html`<li>${trip}</li>`)}
      </ul>
      <nav aria-label="Pages of trips">
        ${repeat(
          pages,
          (page) => html`
            <a href=${href('/', { page })} aria-current=${page === route.search.page ? 'page' : undefined}>
              Page ${page}
            </a>
          `,
        )}
      </nav>
    `,
    styles: css`
      nav {
        display: flex;
        gap: 16px;
      }
      [aria-current] {
        color: inherit;
        font-weight: 700;
      }
    `,
  }),
);

export const NotFound = defineComponent(() => html`<p>There is no such page. <a href="/">The first one</a></p>`);
