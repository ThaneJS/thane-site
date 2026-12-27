import { defineRoutes } from 'thane/router';
import { NotFound, Welcome } from './shell.component.js';
import { signedIn } from './session.store.js';

export default defineRoutes({
  '/': { component: Welcome },
  '/orders': {
    component: () => import('./pages/account.page.js').then((m) => m.OrdersPage),
    canEnter: () => signedIn() || '/sign-in',
  },
  '/sign-in': { component: () => import('./pages/account.page.js').then((m) => m.SignInPage) },
  '/my-orders': { redirectTo: '/orders' },
  'notFound': { component: NotFound },
});
