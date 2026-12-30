import { defineRoutes } from 'thane/router';
import { ArticlePage } from './pages/Article.js';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/*': { component: ArticlePage },
  'notFound': { component: NotFound },
});
