import { defineRoutes } from 'thane/router';
import { basket } from './stores/Basket.js';
import { MenuPage, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: MenuPage },
  '/checkout': {
    component: () => import('./pages/Cafe.js').then((m) => m.CheckoutPage),
    canEnter: () => basket().length > 0 || '/',
  },
  '/orders/:id': { component: () => import('./pages/Cafe.js').then((m) => m.OrderPage) },
  // Addresses that were on last year's receipts
  '/pay': { redirectTo: '/checkout' },
  '/receipt/:id': { redirectTo: (route) => `/orders/${route.params['id']}` },
  'notFound': { component: NotFound },
});
