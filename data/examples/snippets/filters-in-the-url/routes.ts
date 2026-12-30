import { defineRoutes, searchFlag, searchOneOf, searchString } from 'thane/router';
import { BooksPage, NotFound } from './pages/Books.js';

export default defineRoutes({
  '/': { redirectTo: '/books' },
  '/books': {
    component: BooksPage,
    search: { q: searchString(''), sort: searchOneOf(['title', 'year'], 'title'), newer: searchFlag() },
  },
  'notFound': { component: NotFound },
});
