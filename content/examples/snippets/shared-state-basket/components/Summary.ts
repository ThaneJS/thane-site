import { defineComponent, html } from 'thane';
import { basket, empty, total } from '../stores/Basket.js';

export const Summary = defineComponent(
  () => html`
    <p>${basket().length} in the basket, £${total().toFixed(2)}</p>
    <button class="quiet" disabled=${basket().length === 0} @click=${empty}>Empty the basket</button>
  `,
);
