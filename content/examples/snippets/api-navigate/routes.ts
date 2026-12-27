import { defineComponent, definePage, html } from 'thane';
import { defineRoutes } from 'thane/router';

const parcels: Record<string, string> = { 7001: 'In the van since eight', 7002: 'With your neighbour at number 9' };

const Empty = defineComponent(() => html`<p>The number is on the card we left.</p>`);
const ParcelPage = definePage(
  '/parcels/:number',
  ({ params }) => parcels[params.number],
  ({ data, route }) => html`<h1>Parcel ${route.params.number}</h1><p>${data}.</p>`,
);
const NotFound = definePage('notFound', ({ route }) => html`<p role="alert">Nothing at ${route.path}.</p>`);

export default defineRoutes({
  '/': { component: Empty },
  '/parcels/:number': { component: ParcelPage },
  'notFound': { component: NotFound },
});
