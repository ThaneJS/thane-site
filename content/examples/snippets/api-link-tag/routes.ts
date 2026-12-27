import { defineRoutes, linkTag } from 'thane/router';
import { ChapterOne, ChapterTwo, NotFound } from './pages/chapters.page.js';

export default defineRoutes(
  {
    '/': { component: ChapterOne, meta: { title: 'The key', next: '/two' } },
    '/two': { component: ChapterTwo, meta: { title: 'The door' } },
    'notFound': { component: NotFound },
  },
  {
    meta: { feed: '/chapters.xml' },
    customMeta: {
      feed: linkTag('alternate', { type: 'application/rss+xml', title: 'New chapters' }),
      next: linkTag('next'),
    },
  },
);
