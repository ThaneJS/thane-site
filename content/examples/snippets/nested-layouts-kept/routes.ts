import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './shell.component.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/reports': { component: () => import('./pages/reports.page.js').then((m) => m.ReportsPage) },
  '/reports/:month': { component: () => import('./pages/reports.page.js').then((m) => m.ReportPage) },
  'notFound': { component: NotFound },
});
