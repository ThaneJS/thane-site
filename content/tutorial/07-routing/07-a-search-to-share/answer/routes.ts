import { defineRoutes, searchString } from 'thane/router';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Teas.js').then((m) => m.TeasPage), search: { q: searchString('') } },
  '/teas/:id': { component: () => import('./pages/Tea.js').then((m) => m.TeaPage) },
  '/basket': { component: () => import('./pages/Basket.js').then((m) => m.BasketPage) },
  'notFound': { component: NotFound },
});
