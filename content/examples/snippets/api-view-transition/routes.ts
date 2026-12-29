import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>That tin is empty.</p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/Paints.js').then((m) => m.PaintsPage) },
  '/paints/:id': { component: () => import('./pages/Paints.js').then((m) => m.PaintPage) },
  'notFound': { component: NotFound },
});
