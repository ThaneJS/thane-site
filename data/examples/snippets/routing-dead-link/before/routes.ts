import { defineRoutes } from 'thane/router';
import { Hours, NotFound, Welcome } from './components/Shell.js';

export default defineRoutes({
  '/': { component: Welcome },
  '/opening-hours': { component: Hours },
  'notFound': { component: NotFound },
});
