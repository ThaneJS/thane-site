import { defineRoutes } from 'thane/router';
import { Entrance, NotFound } from './pages/gallery.page.js';
import { LoadingPage } from './pages/loading.page.js';

export default defineRoutes({
  '/': { component: Entrance, meta: { title: 'the entrance' } },
  '/galleries/:number': {
    component: () => import('./pages/gallery.page.js').then((m) => m.GalleryPage),
    meta: (route) => ({ title: `gallery ${route.params.number}` }),
  },
  'notFound': { component: NotFound },
  'loading': { component: LoadingPage },
});
