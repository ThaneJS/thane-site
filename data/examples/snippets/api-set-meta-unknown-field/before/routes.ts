import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { SongPage } from './pages/Song.js';

const Album = defineComponent(
  () =>
    html`<h1>Harbour lights</h1><p><a href="/songs/night-ferry">Night ferry</a> and <a href="/songs/salt">Salt</a></p>`,
);
const NotFound = defineComponent(() => html`<p>Not on this album.</p>`);

export default defineRoutes({
  '/': { component: Album, meta: { title: 'Harbour lights' } },
  '/songs/:id': { component: SongPage },
  'notFound': { component: NotFound },
});
