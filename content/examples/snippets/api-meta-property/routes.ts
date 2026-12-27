import { defineRoutes, metaProperty } from 'thane/router';
import { FrontPage, NotFound, StormPage } from './pages/gazette.page.js';

export default defineRoutes(
  {
    '/': { component: FrontPage, meta: { title: 'The Gazette' } },
    '/storm': {
      component: StormPage,
      meta: { title: 'After the storm', type: 'article', published: '2026-11-03' },
    },
    'notFound': { component: NotFound },
  },
  {
    meta: { appId: '1234567890' },
    customMeta: { appId: metaProperty('fb:app_id'), published: metaProperty('article:published_time') },
  },
);
