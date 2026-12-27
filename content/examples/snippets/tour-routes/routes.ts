import { defineRoutes } from 'thane/router';
import { NotFound } from './shell.component.js';
import { TeaPage, TeasPage } from './teas.page.js';

export default defineRoutes({
  '/': { component: TeasPage, meta: { title: 'All teas' } },
  '/teas/:id': { component: TeaPage },
  'notFound': { component: NotFound, meta: { title: 'Not found' } },
});
