import { defineRoutes } from 'thane/router';
import { ErrorPage } from './error.page.js';
import { NotFound } from './not-found.page.js';

export default defineRoutes(
  {
    '/': { component: () => import('./teas.page.js').then((m) => m.TeasPage), meta: { title: 'Our teas' } },
    '/teas/:id': { component: () => import('./tea.page.js').then((m) => m.TeaPage) },
    '/basket': {
      component: () => import('./basket.page.js').then((m) => m.BasketPage),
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
