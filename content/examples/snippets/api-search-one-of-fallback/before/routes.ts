import { defineComponent, html } from 'thane';
import { defineRoutes, searchOneOf } from 'thane/router';
import { MushroomsPage } from './pages/Mushrooms.js';

const NotFound = defineComponent(() => html`<p>Nothing grows here.</p>`);

export default defineRoutes({
  '/': { component: MushroomsPage, search: { sort: searchOneOf(['name', 'season'], 'date') } },
  'notFound': { component: NotFound },
});
