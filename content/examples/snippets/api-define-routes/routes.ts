import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: () => import('./pages/walks.page.js').then((m) => m.WalksPage), meta: { title: 'Walks' } },
  '/walks/:id': {
    component: () => import('./pages/walks.page.js').then((m) => m.WalkPage),
    meta: (route) => ({ title: `Walk ${route.params.id}` }),
  },
  '/hikes/:id': { redirectTo: (route) => `/walks/${route.params.id}` },
  'notFound': { component: NotFound, meta: { title: 'Not found', robots: 'noindex' } },
});
