import { defineComponent, effect, html, signal } from 'thane';

export const Rename = defineComponent(() => {
  const playlist = signal('Sunday morning');
  const draft = signal('');
  effect(() => {
    draft(playlist());
  });

  return html`
    <label>Playlist <input bind:value=${draft} /></label>
    <button @click=${playlist(draft())}>Rename</button>
  `;
});
