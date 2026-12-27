import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>Nothing is planted there. <a href="/">A new bed</a></p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/new-bed.page.js').then((m) => m.NewBedPage) },
  '/beds/:name': { component: () => import('./pages/new-bed.page.js').then((m) => m.BedPage) },
  'notFound': { component: NotFound },
});
