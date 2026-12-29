import { defineRoutes } from 'thane/router';
import { ContactPage, HomePage, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/work': { component: () => import('./pages/Work.js').then((m) => m.WorkPage) },
  '/work/:id': { component: () => import('./pages/Work.js').then((m) => m.PiecePage) },
  '/contact': { component: ContactPage },
  'notFound': { component: NotFound },
});
