import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Shop.js').then((m) => m.TeasPage) },
  '/about': { component: () => import('./pages/Shop.js').then((m) => m.AboutPage) },
  '/visit': { component: () => import('./pages/Shop.js').then((m) => m.VisitPage) },
  'notFound': { component: NotFound },
});
