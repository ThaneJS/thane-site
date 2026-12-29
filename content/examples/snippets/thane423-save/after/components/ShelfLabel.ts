import { action, defineComponent, html, signal, when } from 'thane';
import { saveLabel } from '../services/Api.js';

export const ShelfLabel = defineComponent(() => {
  const label = signal('Poetry');
  const saved = signal('Poetry');

  const save = action(async () => {
    saved(await saveLabel(label()));
  });

  return html`
    <label for="label">Name of the shelf</label>
    <input id="label" bind:value=${label} /> <button @click=${save()} disabled=${save.pending()}>Save</button>
    <p>The shelf is called “${saved()}”.</p>
    ${when(save.error(), html`<p role="alert">The name was not saved.</p>`)}
  `;
});
