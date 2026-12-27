import { defineRoutes } from 'thane/router';
import { NotFound } from './not-found.page.js';

export default defineRoutes({
  '/': { component: () => import('./teas.page.js').then((m) => m.TeasPage) },
  'notFound': { component: NotFound },
});
