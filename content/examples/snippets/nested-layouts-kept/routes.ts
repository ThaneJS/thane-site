import { defineRoutes } from 'thane/router';
import { HomePage, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: HomePage },
  '/reports': { component: () => import('./pages/Reports.js').then((m) => m.ReportsPage) },
  '/reports/:month': { component: () => import('./pages/Reports.js').then((m) => m.ReportPage) },
  'notFound': { component: NotFound },
});
