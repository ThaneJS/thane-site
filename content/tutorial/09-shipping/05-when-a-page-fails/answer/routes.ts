import { defineRoutes } from 'thane/router';
import { ErrorPage } from './pages/Error.js';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes(
  {
    '/': { component: () => import('./pages/Teas.js').then((m) => m.TeasPage), meta: { title: 'Our teas' } },
    '/teas/:id': { component: () => import('./pages/Tea.js').then((m) => m.TeaPage) },
    '/basket': {
      component: () => import('./pages/Basket.js').then((m) => m.BasketPage),
      meta: { title: 'Your basket' },
    },
    'notFound': { component: NotFound, meta: { title: 'No such page', robots: 'noindex' } },
    'error': { component: ErrorPage, meta: { title: 'Something went wrong' } },
    'loading': { color: 'var(--leaf)' },
  },
  {
    meta: {
      siteUrl: 'https://kettle-lane.example',
      title: 'Kettle Lane',
      titleTemplate: '%s | Kettle Lane',
      description: 'Loose-leaf tea, packed on the day we send it.',
    },
  },
);
