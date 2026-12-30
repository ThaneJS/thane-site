import { defineRoutes, href, searchOneOf } from 'thane/router';
import { session } from './stores/Session.js';
import { NotFound } from './components/Shell.js';

/** Enter when signed in; otherwise sign in first, and then come back to `next` */
const signedIn = (next: '/orders' | '/addresses') => async () =>
  (await session.load()).user !== '' || href('/sign-in', { next });

export default defineRoutes({
  '/': { component: () => import('./pages/Shop.js').then((m) => m.HomePage) },
  '/orders': {
    component: () => import('./pages/Shop.js').then((m) => m.OrdersPage),
    canEnter: signedIn('/orders'),
  },
  '/addresses': {
    component: () => import('./pages/Shop.js').then((m) => m.AddressesPage),
    canEnter: signedIn('/addresses'),
  },
  '/sign-in': {
    component: () => import('./pages/SignIn.js').then((m) => m.SignInPage),
    search: { next: searchOneOf(['/orders', '/addresses'], '/orders') },
  },
  'notFound': { component: NotFound },
});
