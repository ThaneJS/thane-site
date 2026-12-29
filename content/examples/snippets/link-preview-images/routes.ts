import { defineRoutes } from 'thane/router';
import { NotFound, TeaPage, TeasPage } from './pages/Teas.js';

export default defineRoutes(
  {
    '/': { component: TeasPage, meta: { title: 'Teas' } },
    '/teas/:id': { component: TeaPage },
    'notFound': { component: NotFound, meta: { title: 'Not found', robots: 'noindex' } },
  },
  {
    meta: {
      siteUrl: 'https://teas.example',
      title: 'Harbour Teas',
      titleTemplate: '%s | Harbour Teas',
      description: 'Loose leaf tea, packed on the day it is sent.',
      image: { url: '/previews/shop.png', alt: 'A shelf of tea tins', width: 1200, height: 630 },
    },
  },
);
