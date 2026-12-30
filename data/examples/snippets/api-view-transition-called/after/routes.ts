import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Dawn = defineComponent(() => html`<h1>Dawn</h1><p><a href="/dusk">Dusk</a></p>`);
const Dusk = defineComponent(() => html`<h1>Dusk</h1><p><a href="/">Dawn</a></p>`);
const NotFound = defineComponent(() => html`<p>There is no such hour.</p>`);

export default defineRoutes({
  '/': { component: Dawn },
  '/dusk': { component: Dusk },
  'notFound': { component: NotFound },
});
