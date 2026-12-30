import { defineRoutes } from 'thane/router';
import { Failed, NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': { component: () => import('./pages/Concert.js').then((m) => m.ConcertsPage) },
  '/concerts/:id': { component: () => import('./pages/Concert.js').then((m) => m.ConcertPage) },
  'notFound': { component: NotFound },
  'error': { component: Failed },
  'loading': { color: 'var(--accent-text)', height: '4px' },
});
