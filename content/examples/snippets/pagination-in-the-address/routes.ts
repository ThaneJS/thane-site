import { defineRoutes, searchNumber } from 'thane/router';
import { NotFound, TripsPage } from './pages/Trips.js';

export default defineRoutes({
  '/': { component: TripsPage, meta: { title: 'Trips' }, search: { page: searchNumber(1) } },
  'notFound': { component: NotFound },
});
