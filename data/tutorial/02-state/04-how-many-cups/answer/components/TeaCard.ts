import { computed, defineComponent, html, signal } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';

const tea = { name: 'Assam', origin: 'India', price: 850 };

export const TeaCard = defineComponent(() => {
  const packets = signal(1);
  const total = computed(() => packets() * tea.price);
  const grams = computed(() => packets() * 100);
  const cups = computed(() => grams() / 2.5);
  return html`
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, ${formatPrice(tea.price)} a packet</p>
      <p>Packets: ${packets()}, ${formatPrice(total())}</p>
      <p>${grams()} g, enough for ${cups()} cups</p>
      <button @click=${packets(packets() + 1)}>One more</button>
      <button class="quiet" @click=${packets(1)}>Back to one</button>
    </article>
  `;
});
