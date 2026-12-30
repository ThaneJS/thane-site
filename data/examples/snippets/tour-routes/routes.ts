import { defineRoutes } from 'thane/router';
import { NotFound } from './components/Shell.js';
import { TeaPage, TeasPage } from './pages/Teas.js';

export default defineRoutes({
  '/': { component: TeasPage, meta: { title: 'All teas' } },
  '/teas/:id': { component: TeaPage },
  'notFound': { component: NotFound, meta: { title: 'Not found' } },
});
