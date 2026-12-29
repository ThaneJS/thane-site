import { defineComponent, definePage, html } from 'thane';
import { href } from 'thane/router';

export const Seasons = defineComponent(
  () =>
    html`<h1>Lighthouse</h1><p><a href=${href('/season/:season/:episode', { season: 2, episode: 1 })}>Season 2</a></p>`,
);

export const EpisodePage = definePage(
  '/season/:season/:episode',
  ({ route }) => html`<h1>Season ${route.params.season}, episode ${route.params.episode}</h1><p>The lamp goes out.</p>`,
);
