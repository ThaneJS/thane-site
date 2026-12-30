import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Shop.js').then((m) => m.TeasPage), meta: { title: 'Teas' } },
  '/teas/:id': { component: () => import('./pages/Shop.js').then((m) => m.TeaPage) },
  '/basket': { component: () => import('./pages/Shop.js').then((m) => m.BasketPage), meta: { title: 'Basket' } },
  'notFound': { component: NotFound, meta: { title: 'No such page' } },
});
