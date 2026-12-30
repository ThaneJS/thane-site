import { defineRoutes } from 'thane/router';
import { NotFound } from './pages/NotFound.js';
import { StationPage, StationsPage } from './pages/Stations.js';

export default defineRoutes({
  '/': { component: StationsPage },
  '/stations/:slug': { component: StationPage },
  'notFound': { component: NotFound },
});
