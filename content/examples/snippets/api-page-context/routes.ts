import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such shelf.</p>`);

export default defineRoutes({
  '/': { redirectTo: '/shelves/A3' },
  '/shelves/:shelf': { component: () => import('./pages/library.page.js').then((m) => m.ShelfPage) },
  '/shelves/:shelf/books/:book': { component: () => import('./pages/library.page.js').then((m) => m.BookPage) },
  'notFound': { component: NotFound },
});
