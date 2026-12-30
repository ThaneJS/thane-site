import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { EpisodePage, Seasons } from './components/Seasons.js';

const NotFound = defineComponent(() => html`<p>That was never filmed.</p>`);

export default defineRoutes({
  '/': { component: Seasons },
  '/season/:season/:episode': { component: EpisodePage },
  'notFound': { component: NotFound },
});
