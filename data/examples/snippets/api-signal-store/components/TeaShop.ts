import { defineComponent, html } from 'thane';
import { addPacket, packets } from '../stores/Basket.js';

const BasketCount = defineComponent(() => html`<p>Basket: ${packets()} ${packets() === 1 ? 'packet' : 'packets'}</p>`);

const Offer = defineComponent<{ tea: string }>(
  ({ props }) => html`<p>${props.tea} <button @click=${addPacket}>Add to basket</button></p>`,
);

export const TeaShop = defineComponent(
  () => html`
    <h3>Tea by post</h3>
    ${Offer({ tea: 'Assam, 125 g' })} ${Offer({ tea: 'Sencha, 80 g' })} ${BasketCount()}
  `,
);
