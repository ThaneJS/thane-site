import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { fetchTeas } from '../services/Api.js';

export const TeaList = defineComponent(() => {
  const kind = signal('Black');
  const teas = computed(async (signal) => fetchTeas(kind(), signal));

  return html`
    <label for="kind">Kind</label>
    <select id="kind" bind:value=${kind}>
      <option>Black</option>
      <option>Green</option>
      <option>Herbal</option>
    </select>
    ${when(
      teas,
      (names) => html`
        <ul>
          ${repeat(names, (name) => html`<li>${name}</li>`, { key: (name) => name })}
        </ul>
      `,
      {
        loading: html`<p>Loading</p>`,
        failed: html`<p role="alert">${teas.error()?.message} <button @click=${teas.reload()}>Try again</button></p>`,
      },
    )}
  `;
});
