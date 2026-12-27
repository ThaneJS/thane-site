import { defineRoutes } from 'thane/router';
import { ContactPage, HomePage, NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/work': { component: () => import('./pages/work.page.js').then((m) => m.WorkPage) },
  '/work/:id': { component: () => import('./pages/work.page.js').then((m) => m.PiecePage) },
  '/contact': { component: ContactPage },
  'notFound': { component: NotFound },
});
