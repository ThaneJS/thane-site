import { defineRoutes } from 'thane/router';
import { Essay, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: Essay, meta: { title: 'On walking slowly', author: 'Ruth Adeyemi' } },
  'notFound': { component: NotFound },
});
