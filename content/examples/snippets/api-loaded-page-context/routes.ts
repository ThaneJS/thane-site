import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>That boat is not ours. <a href="/boats/wren">Wren is</a></p>`);

export default defineRoutes({
  '/': { redirectTo: '/boats/wren' },
  '/boats/:id': { component: () => import('./pages/boat.page.js').then((m) => m.BoatPage) },
  'notFound': { component: NotFound },
});
