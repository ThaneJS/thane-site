import { defineRoutes } from 'thane/router';
import { Failed, NoTrain } from './pages/Train.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Board.js').then((m) => m.BoardPage) },
  '/trains/:id': { component: () => import('./pages/Train.js').then((m) => m.TrainPage) },
  'notFound': { component: NoTrain },
  'error': { component: Failed },
});
