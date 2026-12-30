import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Teas.js').then((m) => m.TeasPage), meta: { title: 'Teas' } },
  '/teas/:id': { component: () => import('./pages/Teas.js').then((m) => m.TeaPage) },
  'notFound': { component: NotFound },
});
