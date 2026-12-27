import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: () => import('./shop.page.js').then((m) => m.TeasPage), meta: { title: 'Teas' } },
  '/teas/:id': { component: () => import('./shop.page.js').then((m) => m.TeaPage) },
  '/basket': { component: () => import('./shop.page.js').then((m) => m.BasketPage), meta: { title: 'Basket' } },
  'notFound': { component: NotFound, meta: { title: 'No such page' } },
});
