import { computed, css, defineComponent, html, repeat, signal, when } from 'thane';
import { LoadFailed } from '../components/LoadFailed.js';
import { TeaCard } from '../components/TeaCard.js';
import { teas } from '../stores/Teas.js';

export const TeasPage = defineComponent(() => {
  const search = signal('');
  const cheapestFirst = signal(false);
  const found = computed(() =>
    (teas() ?? []).filter((tea) => tea.name.toLowerCase().includes(search().trim().toLowerCase())),
  );
  const shown = computed(() => (cheapestFirst() ? found().toSorted((a, b) => a.price - b.price) : found()));
  return {
    template: html`
      <h1>Our teas</h1>
      <p>Loose-leaf tea, packed on the day we send it.</p>
      <p>
        <label for="search">Find a tea</label>
        <input id="search" bind:value=${search} @keydown.esc=${search('')} />
        <button @click=${cheapestFirst(!cheapestFirst())}>
          ${cheapestFirst() ? 'Our own order' : 'Cheapest first'}
        </button>
      </p>
      ${when(
        teas,
        html`
          <ul>
            ${repeat(shown(), (tea) => html`<li>${TeaCard({ tea })}</li>`, {
              key: 'id',
              empty: html`<li>We have no tea of that name.</li>`,
            })}
          </ul>
        `,
        { loading: html`<p>Fetching the teas…</p>`, failed: LoadFailed() },
      )}
    `,
    styles: css`
      ul {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 16px;
        padding: 0;
        list-style: none;
      }
      input {
        margin-right: 8px;
      }
      .tea-card {
        height: 100%;
      }
    `,
  };
});
