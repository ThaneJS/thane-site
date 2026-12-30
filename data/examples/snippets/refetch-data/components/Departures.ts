import { computed, defineComponent, effect, html, onCleanup, repeat, signal, when } from 'thane';
import { loadBoard } from '../services/Api.js';

export const Departures = defineComponent(() => {
  const board = computed(async (signal) => loadBoard(signal));
  const follow = signal(false);

  effect(() => {
    if (!follow()) return;
    const timer = setInterval(() => {
      if (!board.loading()) board.reload();
    }, 3000);
    onCleanup(() => clearInterval(timer));
  });

  return html`
    ${when(
      board,
      (now) => html`
        <table aria-busy=${board.loading()}>
          <caption> Departures at ${now.at} </caption>
          <tbody>
            ${repeat(
              now.trains,
              (train) => html`
                <tr>
                  <td>${train.at}</td>
                  <th scope="row">${train.to}</th>
                  <td>${train.late > 0 ? `${train.late} min late` : 'on time'}</td>
                </tr>
              `,
              { key: 'id' },
            )}
          </tbody>
        </table>
      `,
      { loading: html`<p role="status">Loading the board…</p>` },
    )}
    <button @click=${board.reload()}>${board.loading() ? 'Loading…' : 'Refresh'}</button>
    <label><input type="checkbox" bind:checked=${follow} /> Every three seconds</label>
    ${when(
      board.error(),
      (error) => html`<p role="alert">${error.message}. ${board() ? 'These are the last times we had.' : ''}</p>`,
    )}
  `;
});
