import { defineRoutes } from 'thane/router';
import { NotFound, TastingPage, TastingsPage } from './tastings.pages.js';

export default defineRoutes(
  {
    '/': {
      component: TastingsPage,
      meta: {
        title: 'Tastings',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Store',
          'name': 'Harbour Teas',
          'url': 'https://teas.example',
          'openingHours': 'Mo-Sa 09:00-17:00',
        },
      },
    },
    '/tastings/:id': { component: TastingPage },
    'notFound': { component: NotFound, meta: { title: 'Not found', robots: 'noindex' } },
  },
  { meta: { siteUrl: 'https://teas.example', title: 'Harbour Teas' } },
);
