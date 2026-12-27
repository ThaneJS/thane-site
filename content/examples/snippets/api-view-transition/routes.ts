import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>That tin is empty.</p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/paints.page.js').then((m) => m.PaintsPage) },
  '/paints/:id': { component: () => import('./pages/paints.page.js').then((m) => m.PaintPage) },
  'notFound': { component: NotFound },
});
