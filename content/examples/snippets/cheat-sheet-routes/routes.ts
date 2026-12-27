import { defineRoutes, searchOneOf } from 'thane/router';
import { NotFound } from './shell.component.js';

export default defineRoutes(
  {
    '/': {
      component: () => import('./trains.page.js').then((m) => m.TrainsPage),
      search: { sort: searchOneOf(['time', 'town'], 'time') }, // /?sort=town
    },
    '/trains/:id': { component: () => import('./trains.page.js').then((m) => m.TrainPage) },
    '/departures': { redirectTo: '/' },
    'notFound': { component: NotFound, meta: { title: 'No such page' } },
  },
  { meta: { title: 'Departures', titleTemplate: '%s | Departures' } },
);
