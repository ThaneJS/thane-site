import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/shop': { component: () => import('./shop.page.js').then((m) => m.TeasPage), meta: { title: 'Teas' } },
  '/shop/teas/:id': { component: () => import('./shop.page.js').then((m) => m.TeaPage) },
  '/shop/basket': { component: () => import('./shop.page.js').then((m) => m.BasketPage), meta: { title: 'Basket' } },
  'notFound': { component: NotFound, meta: { title: 'No such page' } },
});
