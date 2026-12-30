import { defineRoutes } from 'thane/router';
import { GuidePage, GuidesPage } from './pages/Guides.js';
import { NotFound } from './pages/NotFound.js';

export default defineRoutes({
  '/': { component: GuidesPage },
  '/guides/*': { component: GuidePage },
  'notFound': { component: NotFound },
});
