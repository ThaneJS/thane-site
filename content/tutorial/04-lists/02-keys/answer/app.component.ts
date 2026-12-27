import { computed, defineComponent, html, repeat, signal } from 'thane';
import { formatPrice } from './format-price.js';
import { ShopFooter } from './shop-footer.component.js';
import { TeaCard } from './tea-card.component.js';
import { teas } from './teas.store.js';

export const App = defineComponent(() => {
  const search = signal('');
  const cheapestFirst = signal(false);
  const shown = computed(() => (cheapestFirst() ? teas.toSorted((a, b) => a.price - b.price) : teas));
  return html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    ${TeaCard()}
    <p>
      <label for="search">Find a tea</label>
      <input id="search" bind:value=${search} @keydown.esc=${search('')} />
      <button @click=${cheapestFirst(!cheapestFirst())}>
        ${cheapestFirst() ? 'Our own order' : 'Cheapest first'}
      </button>
    </p>
    <p>You are looking for: ${search()}</p>
    <ul>
      ${repeat(
        shown(),
        (tea) => html`
          <li>
            <label><input type="checkbox" /> ${tea.name}, ${formatPrice(tea.price)}</label>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    ${ShopFooter()}
  `;
});
