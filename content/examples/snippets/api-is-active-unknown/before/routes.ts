import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Clinic = defineComponent(() => html`<h1>Clinic</h1><p>Open until six.</p>`);
const Vets = defineComponent(() => html`<h1>Vets</h1><p>Dr Abara and Dr Lind.</p>`);
const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);

export default defineRoutes({
  '/': { component: Clinic },
  '/vets': { component: Vets },
  'notFound': { component: NotFound },
});
