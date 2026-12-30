import { computed, defineComponent, html, signal } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';

const tea = { name: 'Assam', origin: 'India', price: 850 };
const EUROS_FOR_A_POUND = 1.17;

export const TeaCard = defineComponent(() => {
  const packets = signal(1);
  const inEuros = signal(false);
  const total = computed(() => {
    const pence = packets() * tea.price;
    return inEuros() ? `€${((pence * EUROS_FOR_A_POUND) / 100).toFixed(2)}` : formatPrice(pence);
  });
  return html`
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, ${formatPrice(tea.price)} a packet</p>
      <p>Packets: ${packets()}, ${total()}</p>
      <button @click=${packets(packets() + 1)}>One more</button>
      <button class="quiet" @click=${packets(1)}>Back to one</button>
      <button class="quiet" @click=${inEuros(!inEuros())}>${inEuros() ? 'Show pounds' : 'Show euros'}</button>
    </article>
  `;
});
