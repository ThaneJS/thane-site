import { defineRoutes } from 'thane/router';
import { NotFound, TrainPage, TrainsPage } from './pages/Trains.js';

export default defineRoutes({
  '/': { component: TrainsPage },
  '/trains/:id': { component: TrainPage },
  'notFound': { component: NotFound },
});
