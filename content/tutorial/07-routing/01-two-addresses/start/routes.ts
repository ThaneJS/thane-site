import { defineRoutes } from 'thane/router';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Teas.js').then((m) => m.TeasPage) },
  'notFound': { component: NotFound },
});
