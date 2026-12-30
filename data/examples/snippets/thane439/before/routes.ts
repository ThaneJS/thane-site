import { defineRoutes } from 'thane/router';
import { NewsPage } from './pages/News.js';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/': { component: NewsPage },
  'notFound': { component: NotFound },
});
