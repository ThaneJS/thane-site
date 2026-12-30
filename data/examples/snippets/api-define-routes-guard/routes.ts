import { defineRoutes } from 'thane/router';
import { NotFound, Welcome } from './components/Shell.js';
import { signedIn } from './stores/Session.js';

export default defineRoutes({
  '/': { component: Welcome },
  '/orders': {
    component: () => import('./pages/Account.js').then((m) => m.OrdersPage),
    canEnter: () => signedIn() || '/sign-in',
  },
  '/sign-in': { component: () => import('./pages/Account.js').then((m) => m.SignInPage) },
  '/my-orders': { redirectTo: '/orders' },
  'notFound': { component: NotFound },
});
