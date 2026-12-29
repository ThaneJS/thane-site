import { defineComponent, html } from 'thane';
import { basket, empty } from '../stores/Basket.js';

export const Checkout = defineComponent(
  () => html`
    <p>${basket().length} teas</p>
    <button @click=${empty}>Pay</button>
  `,
);
