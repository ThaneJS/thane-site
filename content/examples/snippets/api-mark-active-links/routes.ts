import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Friday = defineComponent(() => html`<p>Gates at four. The brass band is on first.</p>`);
const Saturday = defineComponent(() => html`<p>Shanties from noon, and a film on the beach.</p>`);
const Sunday = defineComponent(() => html`<p>Breakfast, and the long walk back to the cars.</p>`);
const NotFound = defineComponent(() => html`<p>There is no such day.</p>`);

export default defineRoutes({
  '/': { component: Friday },
  '/saturday': { component: Saturday },
  '/sunday': { component: Sunday },
  'notFound': { component: NotFound },
});
