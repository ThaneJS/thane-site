import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { loadDepartures } from '../services/Api.js';

export const Departures = defineComponent(() => {
  const station = signal('Oslo');
  const trains = computed(async (signal) => loadDepartures(station(), signal));

  return html`
    <label for="from">From</label>
    <select id="from" bind:value=${station}>
      <option>Oslo</option>
      <option>Bergen</option>
      <option>Narvik</option>
    </select>
    ${when(
      trains,
      (board) => html`
        <ul aria-busy=${trains.loading()}>
          ${repeat(board, (train) => html`<li>${train.time} to ${train.to}</li>`, { key: 'time' })}
        </ul>
      `,
      {
        loading: html`<p>Loading the board</p>`,
        failed: html`<p role="alert"
          >${trains.error()?.message} <button @click=${trains.reload()}>Try again</button></p
        >`,
      },
    )}
  `;
});
