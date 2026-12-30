import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { searchTeas } from '../services/Teas.js';

export const TeaSearch = defineComponent(() => {
  const text = signal('');
  const teas = computed(async (signal) => searchTeas(text(), signal));

  return html`
    <label>Search <input type="search" bind:value=${text} /></label>
    ${when(
      teas,
      (found) => html`
        <ul aria-busy=${teas.loading()}>
          ${repeat(found, (tea) => html`<li>${tea.name}</li>`, {
            key: 'id',
            empty: html`<li>No tea has that name</li>`,
          })}
        </ul>
      `,
      {
        loading: html`<p role="status">Loading the teas</p>`,
        failed: html`<p role="alert">${teas.error()?.message} <button @click=${teas.reload()}>Try again</button></p>`,
      },
    )}
  `;
});
