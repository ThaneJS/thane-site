import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { formatPrice } from './format-price.js';
import { ShopFooter } from './shop-footer.component.js';
import { TeaCard } from './tea-card.component.js';
import { teas } from './teas.store.js';

export const App = defineComponent(() => {
  const basket = signal(0);
  const search = signal('');
  const cheapestFirst = signal(false);
  const found = computed(() => teas.filter((tea) => tea.name.toLowerCase().includes(search().trim().toLowerCase())));
  const shown = computed(() => (cheapestFirst() ? found().toSorted((a, b) => a.price - b.price) : found()));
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
    <p>In your basket: ${basket()}</p>
    <ul>
      ${repeat(
        shown(),
        (tea) => html`
          <li>
            ${tea.name}, ${formatPrice(tea.price)}
            ${when(
              tea.stock > 0,
              html`<button @click=${basket(basket() + 1)}>Add to basket</button>`,
              html`<em>Sold out</em>`,
            )}
          </li>
        `,
        { key: 'id', empty: html`<li>We have no tea of that name.</li>` },
      )}
    </ul>
    ${ShopFooter()}
  `;
});
