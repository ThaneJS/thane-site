import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: () => import('./pages/teas.page.js').then((m) => m.TeasPage), meta: { title: 'Teas' } },
  '/teas/:id': { component: () => import('./pages/teas.page.js').then((m) => m.TeaPage) },
  'notFound': { component: NotFound },
});
