import { defineComponent, definePage, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Home = defineComponent(() => html`<h1>Studio</h1><p>We draw signs and paint them.</p>`);
const Work = defineComponent(
  () => html`<h1>Work</h1><p><a href="/work/harbour">The harbour office</a> and <a href="/work/baker">a baker</a></p>`,
);
const WorkPage = definePage('/work/:id', ({ route }) => html`<h1>Work: ${route.params.id}</h1><p>Gold on black.</p>`);
const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

export default defineRoutes({
  '/': { component: Home },
  '/work': { component: Work },
  '/work/:id': { component: WorkPage },
  'notFound': { component: NotFound },
});
