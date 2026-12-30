import { action, computed, defineComponent, html } from 'thane';
import { loadClaps, sendClap } from '../services/Api.js';

export const Claps = defineComponent(() => {
  const claps = computed(async () => loadClaps());
  const clap = action(async () => {
    claps.optimistic((shown) => (shown ?? 0) + 1);
    await sendClap();
  });

  return html`
    <p>${claps() ?? 'Counting the'} claps for the quartet</p>
    <button @click=${clap()}>Clap</button>
    <p role="alert">${(clap.error() ?? claps.error())?.message}</p>
  `;
});
