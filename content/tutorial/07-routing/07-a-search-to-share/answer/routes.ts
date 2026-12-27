import { defineRoutes, searchString } from 'thane/router';
import { NotFound } from './not-found.page.js';

export default defineRoutes({
  '/': { component: () => import('./teas.page.js').then((m) => m.TeasPage), search: { q: searchString('') } },
  '/teas/:id': { component: () => import('./tea.page.js').then((m) => m.TeaPage) },
  '/basket': { component: () => import('./basket.page.js').then((m) => m.BasketPage) },
  'notFound': { component: NotFound },
});
