import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such recipe.</p>`);

export default defineRoutes(
  {
    '/': { redirectTo: '/recipes/parkin' },
    '/recipes/:id': {
      component: () => import('./pages/recipe.page.js').then((m) => m.RecipePage),
      meta: { title: 'A recipe' },
    },
    'notFound': { component: NotFound },
  },
  { meta: { titleTemplate: '%s | The bakehouse', description: 'Northern baking' } },
);
