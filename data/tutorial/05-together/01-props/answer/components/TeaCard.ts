import { computed, defineComponent, html, signal } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';
import type { Tea } from '../stores/Teas.js';

export const TeaCard = defineComponent<{ tea: Tea }>(({ props }) => {
  const packets = signal(1);
  const total = computed(() => packets() * props.tea.price);
  const open = signal(false);
  return html`
    <article>
      <h2>${props.tea.name}</h2>
      <p>${props.tea.origin}, ${formatPrice(props.tea.price)} a packet</p>
      <button class:quiet=${!open()} aria-expanded=${open()} @click=${open(!open())}>About this tea</button>
      <p hidden=${!open()}>${props.tea.about}</p>
      <p>Packets: ${packets()}, ${formatPrice(total())}</p>
      <button disabled=${packets() === 1} @click=${packets(packets() - 1)}>One fewer</button>
      <button @click=${packets(packets() + 1)}>One more</button>
    </article>
  `;
});
