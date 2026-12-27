import { defineComponent, html } from 'thane';
import { defineRoutes, searchString } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

export default defineRoutes({
  '/': { redirectTo: '/plants?q=rose' },
  '/plants': {
    component: () => import('./pages/plants.page.js').then((m) => m.PlantsPage),
    search: { q: searchString('') },
  },
  'notFound': { component: NotFound },
});
