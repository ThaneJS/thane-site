import { defineRoutes } from 'thane/router';
import { basket } from './basket.store.js';
import { MenuPage, NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: MenuPage },
  '/checkout': {
    component: () => import('./cafe.pages.js').then((m) => m.CheckoutPage),
    canEnter: () => basket().length > 0 || '/',
  },
  '/orders/:id': { component: () => import('./cafe.pages.js').then((m) => m.OrderPage) },
  // Addresses that were on last year's receipts
  '/pay': { redirectTo: '/checkout' },
  '/receipt/:id': { redirectTo: (route) => `/orders/${route.params['id']}` },
  'notFound': { component: NotFound },
});
