import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such bird.</p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/birds.page.js').then((m) => m.BirdsPage) },
  '/birds/:name': { component: () => import('./pages/birds.page.js').then((m) => m.BirdPage) },
  'notFound': { component: NotFound },
});
