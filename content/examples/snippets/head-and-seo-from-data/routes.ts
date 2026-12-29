import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes(
  {
    '/': { component: () => import('./pages/Recipes.js').then((m) => m.RecipesPage) },
    '/recipes/:slug': { component: () => import('./pages/Recipes.js').then((m) => m.RecipePage) },
    'notFound': { component: NotFound },
  },
  { meta: { title: 'The Weekday Kitchen', titleTemplate: '%s | The Weekday Kitchen' } },
);
