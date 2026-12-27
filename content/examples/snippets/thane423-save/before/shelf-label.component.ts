import { defineComponent, html, signal } from 'thane';
import { saveLabel } from './api.js';

export const ShelfLabel = defineComponent(() => {
  const label = signal('Poetry');
  const saved = signal('Poetry');

  const save = async () => {
    saved(await saveLabel(label()));
  };

  return html`
    <label for="label">Name of the shelf</label>
    <input id="label" bind:value=${label} /> <button @click=${save}>Save</button>
    <p>The shelf is called “${saved()}”.</p>
  `;
});
