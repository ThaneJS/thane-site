import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const NotFound = defineComponent(() => html`<p>There is no such label.</p>`);

export default defineRoutes({
  '/': { component: () => import('./pages/records.page.js').then((m) => m.LabelsPage) },
  '/labels/:name': { component: () => import('./pages/records.page.js').then((m) => m.LabelPage) },
  'notFound': { component: NotFound },
});
