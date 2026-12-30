import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Museum.js').then((m) => m.MuseumPage), meta: { title: 'Museum' } },
  '/hours': { component: () => import('./pages/Museum.js').then((m) => m.HoursPage), meta: { title: 'Hours' } },
  'notFound': { component: NotFound },
});
