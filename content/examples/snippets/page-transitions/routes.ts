import { defineRoutes } from 'thane/router';
import { NotFound, TeaPage, TeasPage } from './pages/Teas.js';

export default defineRoutes({
  '/': { component: TeasPage },
  '/teas/:id': { component: TeaPage },
  'notFound': { component: NotFound },
});
