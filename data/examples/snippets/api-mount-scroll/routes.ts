import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Rooms = defineComponent(() => html`<p>Two bedrooms, a kitchen, and a porch that looks at the ferry.</p>`);
const Prices = defineComponent(() => html`<p>£95 a night, and £540 for a week. Firewood is included.</p>`);
const Dogs = defineComponent(() => html`<p>Up to two, who sleep downstairs.</p>`);
const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

export default defineRoutes({
  '/': { component: Rooms },
  '/prices': { component: Prices },
  '/dogs': { component: Dogs },
  'notFound': { component: NotFound },
});
