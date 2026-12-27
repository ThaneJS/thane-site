import { definePage, html } from 'thane';
import { setMeta } from 'thane/router';

const songs: Record<string, string> = { 'night-ferry': 'Night ferry', 'salt': 'Salt' };

export const SongPage = definePage('/songs/:id', ({ route }) => {
  const name = songs[route.params.id] ?? 'A song without a name';
  setMeta({ titel: name });
  return html`<h1>${name}</h1><p>3:41</p>`;
});
