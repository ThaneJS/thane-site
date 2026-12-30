import { defineRoutes, searchOneOf } from 'thane/router';
import { NotFound } from './components/Shell.js';

export default defineRoutes(
  {
    '/': {
      component: () => import('./pages/Trains.js').then((m) => m.TrainsPage),
      search: { sort: searchOneOf(['time', 'town'], 'time') }, // /?sort=town
    },
    '/trains/:id': { component: () => import('./pages/Trains.js').then((m) => m.TrainPage) },
    '/departures': { redirectTo: '/' },
    'notFound': { component: NotFound, meta: { title: 'No such page' } },
  },
  { meta: { title: 'Departures', titleTemplate: '%s | Departures' } },
);
