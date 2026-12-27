import { defineRoutes } from 'thane/router';
import { Hours, NotFound, Welcome } from './shell.component.js';

export default defineRoutes({
  '/': { component: Welcome },
  '/opening-hours': { component: Hours },
  'notFound': { component: NotFound },
});
