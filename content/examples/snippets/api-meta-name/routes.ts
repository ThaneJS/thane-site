import { defineRoutes, metaName } from 'thane/router';
import { HarvestPage, NotFound, TidesPage } from './pages/newsletter.page.js';

export default defineRoutes(
  {
    '/': { component: HarvestPage, meta: { title: 'The harvest supper', author: 'Ines Pereira' } },
    '/tides': { component: TidesPage, meta: { title: 'Spring tides', author: 'Tom Reid' } },
    'notFound': { component: NotFound },
  },
  { customMeta: { author: metaName('author') } },
);
