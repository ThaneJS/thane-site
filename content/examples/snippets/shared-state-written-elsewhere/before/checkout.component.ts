import { defineComponent, html } from 'thane';
import { basket } from './basket.store.js';

export const Checkout = defineComponent(
  () => html`
    <p>${basket().length} teas</p>
    <button @click=${() => basket([])}>Pay</button>
  `,
);
