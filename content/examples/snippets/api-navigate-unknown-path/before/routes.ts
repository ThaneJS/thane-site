import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { Bill, Pay } from './bill.component.js';

const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);

export default defineRoutes({
  '/': { component: Bill },
  '/pay': { component: Pay },
  'notFound': { component: NotFound },
});
