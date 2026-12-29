import { defineRoutes } from 'thane/router';
import { Entrance, NotFound } from './pages/Gallery.js';
import { LoadingPage } from './pages/Loading.js';

export default defineRoutes({
  '/': { component: Entrance, meta: { title: 'the entrance' } },
  '/galleries/:number': {
    component: () => import('./pages/Gallery.js').then((m) => m.GalleryPage),
    meta: (route) => ({ title: `gallery ${route.params.number}` }),
  },
  'notFound': { component: NotFound },
  'loading': { component: LoadingPage },
});
