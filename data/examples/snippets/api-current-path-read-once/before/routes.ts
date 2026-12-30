import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Hats = defineComponent(() => html`<h1>Hats</h1>`);
const Toys = defineComponent(() => html`<h1>Toys</h1>`);
const NotFound = defineComponent(() => html`<p>This door is locked.</p>`);

export default defineRoutes({
  '/': { component: Hats },
  '/toys': { component: Toys },
  'notFound': { component: NotFound },
});
