import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/timetable': { component: () => import('./pages/timetable.page.js').then((m) => m.TimetablePage) },
  '/fares': { component: () => import('./pages/fares.page.js').then((m) => m.FaresPage) },
  'notFound': { component: NotFound },
});
