import { defineComponent, html, signal } from 'thane';

export const StationSearch = defineComponent(() => {
  const query = signal('Bristol');

  return html`
    <label for="station">Station</label>
    <input id="station" bind:value=${query} @keyDown.esc=${query('')} />
    <p>${query() ? `Trains to ${query()}. Escape clears the field.` : 'Type a station.'}</p>
  `;
});
