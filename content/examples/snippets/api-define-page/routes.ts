import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such room. <a href="/">Floor plan</a></p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/museum.page.js').then((m) => m.FloorPlan) },
  '/rooms/:room': { component: () => import('./pages/museum.page.js').then((m) => m.RoomPage) },
  'notFound': { component: NotFound },
});
