import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: () => import('./museum.page.js').then((m) => m.MuseumPage), meta: { title: 'Museum' } },
  '/hours': { component: () => import('./museum.page.js').then((m) => m.HoursPage), meta: { title: 'Hours' } },
  'notFound': { component: NotFound },
});
