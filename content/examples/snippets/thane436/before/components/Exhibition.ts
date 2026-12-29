import { action, defineComponent, html, signal, when } from 'thane';
import { fetchRooms } from '../services/Api.js';

export const Exhibition = defineComponent(() => {
  const rooms = signal<string[]>([]);
  const loadRooms = action(async () => {
    rooms(await fetchRooms());
  });

  return {
    template: html`
      <p>Open today: ${rooms().join(', ')}</p>
      ${when(loadRooms.error(), html`<p role="alert">The rooms did not load.</p>`)}
    `,
    onMount: () => {
      void loadRooms();
    },
  };
});
