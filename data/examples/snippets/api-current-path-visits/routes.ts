import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const OnAir = defineComponent(() => html`<h1>On air</h1><p>The shipping forecast.</p>`);
const Schedule = defineComponent(() => html`<h1>Schedule</h1><p>At six, the news. At seven, a play.</p>`);
const NotFound = defineComponent(() => html`<p>Silence.</p>`);

export default defineRoutes({
  '/': { component: OnAir },
  '/schedule': { component: Schedule },
  'notFound': { component: NotFound },
});
