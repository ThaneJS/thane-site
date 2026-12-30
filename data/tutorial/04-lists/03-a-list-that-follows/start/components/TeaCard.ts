import { computed, defineComponent, html, signal } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';

const tea = { name: 'Assam', origin: 'India', price: 850, about: 'Strong and malty. It stands up to milk.' };

export const TeaCard = defineComponent(() => {
  const packets = signal(1);
  const total = computed(() => packets() * tea.price);
  const open = signal(false);
  return html`
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, ${formatPrice(tea.price)} a packet</p>
      <button class:quiet=${!open()} aria-expanded=${open()} @click=${open(!open())}>About this tea</button>
      <p hidden=${!open()}>${tea.about}</p>
      <p>Packets: ${packets()}, ${formatPrice(total())}</p>
      <button disabled=${packets() === 1} @click=${packets(packets() - 1)}>One fewer</button>
      <button @click=${packets(packets() + 1)}>One more</button>
    </article>
  `;
});
