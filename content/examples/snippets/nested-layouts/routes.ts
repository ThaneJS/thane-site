import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/account': { component: () => import('./pages/account.page.js').then((m) => m.ProfilePage) },
  '/account/orders': { component: () => import('./pages/account.page.js').then((m) => m.OrdersPage) },
  '/account/addresses': { component: () => import('./pages/account.page.js').then((m) => m.AddressesPage) },
  'notFound': { component: NotFound },
});
