import { defineComponent, html, signal } from 'thane';

export const StationSearch = defineComponent(() => {
  const query = signal('');

  return html`
    <label for="station">Station</label>
    <input id="station" value=${query()} @input=${(e) => query(e.currentTarget.value)} />
    <p>Trains from ${query()}</p>
  `;
});
