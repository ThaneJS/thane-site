import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { Stops } from './components/Stops.js';

const Bakery = defineComponent(() => html`<h1>Bakery</h1><p>Rolls until eleven.</p>`);
const Pool = defineComponent(() => html`<h1>Pool</h1><p>Lanes from seven.</p>`);
const NotFound = defineComponent(() => html`<p>The bus does not stop here.</p>`);

export default defineRoutes({
  '/': { component: Stops },
  '/bakery': { component: Bakery },
  '/pool': { component: Pool },
  'notFound': { component: NotFound },
});
