import { defineComponent, definePage, html } from 'thane';
import { defineRoutes, searchString } from 'thane/router';

const Welcome = defineComponent(() => html`<p>Pick what you came to do.</p>`);
const Swimming = defineComponent(() => html`<h1>Swimming</h1><p>Lanes from six until nine.</p>`);
const CourtPage = definePage(
  '/courts/:number',
  ({ route }) => html`<h1>Court ${route.params.number}</h1><p>Free on ${route.search.day}.</p>`,
);
const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

export default defineRoutes({
  '/': { component: Welcome },
  '/swimming': { component: Swimming },
  '/courts/:number': { component: CourtPage, search: { day: searchString('weekdays') } },
  'notFound': { component: NotFound },
});
