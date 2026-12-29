import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { WalkPage } from './pages/Walk.js';

const Home = defineComponent(() => html`<h1>Walks</h1><p><a href="/walks/ridge">The ridge walk</a></p>`);
const NotFound = defineComponent(() => html`<p>No walk goes there.</p>`);

export default defineRoutes({
  '/': { component: Home },
  '/walks/:id': { component: Home },
  '/guides/:id': { component: WalkPage },
  'notFound': { component: NotFound },
});
