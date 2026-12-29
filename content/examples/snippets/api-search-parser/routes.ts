import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { searchDay, searchList } from './services/Parsers.js';

const NotFound = defineComponent(() => html`<p>There is no such tour.</p>`);

export default defineRoutes({
  '/': { redirectTo: '/tours?day=2027-05-01&with=dog' },
  '/tours': {
    component: () => import('./pages/Tours.js').then((m) => m.ToursPage),
    search: { day: searchDay, with: searchList },
  },
  'notFound': { component: NotFound },
});
