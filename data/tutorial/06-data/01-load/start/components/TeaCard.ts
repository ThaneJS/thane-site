import { computed, defineComponent, html, signal, when } from 'thane';
import { addToBasket } from '../stores/Basket.js';
import { formatPrice } from '../services/FormatPrice.js';
import type { Tea } from '../stores/Teas.js';

export const TeaCard = defineComponent<{ tea: Tea }>(({ props }) => {
  const packets = signal(1);
  const total = computed(() => packets() * props.tea.price);
  const open = signal(false);
  const add = () => {
    addToBasket(props.tea.id, packets());
    packets(1);
  };
  return html`
    <article>
      <h2>${props.tea.name}</h2>
      <p>${props.tea.origin}, ${formatPrice(props.tea.price)} a packet</p>
      <button class:quiet=${!open()} aria-expanded=${open()} @click=${open(!open())}>About this tea</button>
      <p hidden=${!open()}>${props.tea.about}</p>
      ${when(
        props.tea.stock > 0,
        html`
          <p>Packets: ${packets()}, ${formatPrice(total())}</p>
          <button disabled=${packets() === 1} @click=${packets(packets() - 1)}>One fewer</button>
          <button @click=${packets(packets() + 1)}>One more</button>
          <button @click=${add}>Add to basket</button>
        `,
        html`<p><em>Sold out</em></p>`,
      )}
    </article>
  `;
});
