import { computed, defineComponent, html, when } from 'thane';
import { fetchRooms } from './api.js';

export const Exhibition = defineComponent(() => {
  const rooms = computed(async () => fetchRooms());

  return html`
    <p>Open today: ${rooms()?.join(', ') ?? '…'}</p>
    ${when(rooms.error(), html`<p role="alert">The rooms did not load.</p>`)}
  `;
});
