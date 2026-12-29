import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { searchTeas } from '../services/Api.js';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const TeaSearch = defineComponent(() => {
  const text = signal('');
  const found = computed(async (signal) => {
    const wanted = text().trim();
    if (wanted === '') return [];
    await pause(300);
    return searchTeas(wanted, signal);
  });

  return html`
    <label for="tea">Find a tea</label>
    <input id="tea" type="search" autocomplete="off" placeholder="a, ma, sen…" bind:value=${text} />
    ${when(
      text().trim(),
      when(
        found,
        (teas) => html`
          <p role="status">${found.loading() ? 'Searching…' : `${teas.length} found`}</p>
          <ul>
            ${repeat(teas, (tea) => html`<li>${tea.name}</li>`, { key: 'id' })}
          </ul>
        `,
        {
          loading: html`<p role="status">Searching…</p>`,
          failed: html` <p role="alert">No answer. <button @click=${found.reload()}>Try again</button></p> `,
        },
      ),
    )}
  `;
});
