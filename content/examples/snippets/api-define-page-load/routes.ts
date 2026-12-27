import { defineRoutes } from 'thane/router';
import { Failed, NoTrain } from './pages/train.page.js';

export default defineRoutes({
  '/': { component: () => import('./pages/board.page.js').then((m) => m.BoardPage) },
  '/trains/:id': { component: () => import('./pages/train.page.js').then((m) => m.TrainPage) },
  'notFound': { component: NoTrain },
  'error': { component: Failed },
});
