import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/account': { component: () => import('./pages/Account.js').then((m) => m.ProfilePage) },
  '/account/orders': { component: () => import('./pages/Account.js').then((m) => m.OrdersPage) },
  '/account/addresses': { component: () => import('./pages/Account.js').then((m) => m.AddressesPage) },
  'notFound': { component: NotFound },
});
