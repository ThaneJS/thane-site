import { defineRoutes, href, searchOneOf } from 'thane/router';
import { session } from './session.store.js';
import { NotFound } from './shell.component.js';

/** Enter when signed in; otherwise sign in first, and then come back to `next` */
const signedIn = (next: '/orders' | '/addresses') => async () =>
  (await session.load()).user !== '' || href('/sign-in', { next });

export default defineRoutes({
  '/': { component: () => import('./shop.page.js').then((m) => m.HomePage) },
  '/orders': {
    component: () => import('./shop.page.js').then((m) => m.OrdersPage),
    canEnter: signedIn('/orders'),
  },
  '/addresses': {
    component: () => import('./shop.page.js').then((m) => m.AddressesPage),
    canEnter: signedIn('/addresses'),
  },
  '/sign-in': {
    component: () => import('./sign-in.page.js').then((m) => m.SignInPage),
    search: { next: searchOneOf(['/orders', '/addresses'], '/orders') },
  },
  'notFound': { component: NotFound },
});
