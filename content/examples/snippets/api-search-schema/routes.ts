import { defineComponent, html } from 'thane';
import { defineRoutes, searchFlag, searchNumber, searchOneOf, type SearchSchema } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

const list = {
  sort: searchOneOf(['price', 'year'], 'price'),
  electric: searchFlag(),
  page: searchNumber(1),
} satisfies SearchSchema;

export default defineRoutes({
  '/': { redirectTo: '/bikes' },
  '/bikes': { component: () => import('./pages/bikes.page.js').then((m) => m.BikesPage), search: list },
  'notFound': { component: NotFound },
});
