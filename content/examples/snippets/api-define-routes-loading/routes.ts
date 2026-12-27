import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Desk = defineComponent(
  () => html`
    <h1>County archive</h1>
    <p><a href="/maps/1790">The map of 1790</a>, which is fetched from the cellar</p>
  `,
);
const NotFound = defineComponent(() => html`<p>The archive has no such thing.</p>`);

export default defineRoutes({
  '/': { component: Desk },
  '/maps/:year': { component: () => import('./pages/archive.page.js').then((m) => m.MapPage) },
  'notFound': { component: NotFound },
  'loading': { color: 'tomato', height: '6px', label: 'Fetching from the cellar', delay: 100 },
});
