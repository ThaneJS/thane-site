import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: () => import('./shop.page.js').then((m) => m.TeasPage) },
  '/about': { component: () => import('./shop.page.js').then((m) => m.AboutPage) },
  '/visit': { component: () => import('./shop.page.js').then((m) => m.VisitPage) },
  'notFound': { component: NotFound },
});
