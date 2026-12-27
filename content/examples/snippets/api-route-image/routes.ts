import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>That dish is off.</p>`);

export default defineRoutes(
  {
    '/': { redirectTo: '/dishes/chowder' },
    '/dishes/:id': { component: () => import('./pages/dish.page.js').then((m) => m.DishPage) },
    'notFound': { component: NotFound },
  },
  { meta: { siteUrl: 'https://harbour-kitchen.example' } },
);
