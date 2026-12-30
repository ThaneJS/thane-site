import { defineRoutes } from 'thane/router';
import { ErrorPage, NotFoundPage } from './pages/Fallbacks.js';
import { HomePage } from './components/Shell.js';

export default defineRoutes({
  '/': { component: HomePage, meta: { title: 'Library' } },
  '/books/:id': { component: () => import('./pages/Book.js').then((m) => m.BookPage) },
  'notFound': { component: NotFoundPage, meta: { title: 'Not found', robots: 'noindex' } },
  'error': { component: ErrorPage, meta: { title: 'Something went wrong', robots: 'noindex' } },
});
