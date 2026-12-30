import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/timetable': { component: () => import('./pages/Timetable.js').then((m) => m.TimetablePage) },
  '/fares': { component: () => import('./pages/Fares.js').then((m) => m.FaresPage) },
  'notFound': { component: NotFound },
});
