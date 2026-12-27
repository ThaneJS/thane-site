import { defineComponent, html } from 'thane';
import { basket, empty } from './basket.store.js';

export const Checkout = defineComponent(
  () => html`
    <p>${basket().length} teas</p>
    <button @click=${empty}>Pay</button>
  `,
);
