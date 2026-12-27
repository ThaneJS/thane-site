import { defineRoutes } from 'thane/router';
import { NotFound } from './not-found.page.js';

export default defineRoutes({
  '/': { component: () => import('./teas.page.js').then((m) => m.TeasPage) },
  '/basket': { component: () => import('./basket.page.js').then((m) => m.BasketPage) },
  'notFound': { component: NotFound },
});
