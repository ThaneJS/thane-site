import { defineRoutes } from 'thane/router';
import { CoastPage, NotFound, WalksPage } from './pages/walks.page.js';

export default defineRoutes(
  {
    '/': { component: WalksPage },
    '/coast': {
      component: CoastPage,
      meta: {
        title: 'The coast path',
        description: 'Eleven miles from Whitby to Ravenscar, with the tide times you need.',
        image: { url: '/coast.jpg', alt: 'The path above the sea' },
      },
    },
    'notFound': { component: NotFound, meta: { title: 'Not found', robots: 'noindex' } },
  },
  {
    meta: {
      siteUrl: 'https://walks.example',
      title: 'Slow Walks',
      titleTemplate: '%s | Slow Walks',
      description: 'Day walks that start at a railway station.',
      image: '/walks.jpg',
    },
  },
);
