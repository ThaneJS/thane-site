import { defineRoutes } from 'thane/router';
import { NotFound, TrainPage, TrainsPage } from './trains.pages.js';

export default defineRoutes({
  '/': { component: TrainsPage },
  '/trains/:id': { component: TrainPage },
  'notFound': { component: NotFound },
});
