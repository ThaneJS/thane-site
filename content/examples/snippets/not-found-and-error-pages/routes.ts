import { defineRoutes } from 'thane/router';
import { ErrorPage, NotFoundPage } from './pages/fallbacks.page.js';
import { HomePage } from './shell.component.js';

export default defineRoutes({
  '/': { component: HomePage, meta: { title: 'Library' } },
  '/books/:id': { component: () => import('./pages/book.page.js').then((m) => m.BookPage) },
  'notFound': { component: NotFoundPage, meta: { title: 'Not found', robots: 'noindex' } },
  'error': { component: ErrorPage, meta: { title: 'Something went wrong', robots: 'noindex' } },
});
