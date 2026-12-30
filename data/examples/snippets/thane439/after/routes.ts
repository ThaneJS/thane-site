import { defineRoutes } from 'thane/router';
import { NewsPage, StoryPage } from './pages/News.js';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/': { component: NewsPage },
  '/news/:slug': { component: StoryPage },
  'notFound': { component: NotFound },
});
