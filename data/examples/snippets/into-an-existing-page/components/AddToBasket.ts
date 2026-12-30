import { defineComponent, html } from 'thane';
import { basket } from '../stores/Basket.js';

export const AddToBasket = defineComponent<{ product: string }>(
  ({ props }) => html`
    <button @click=${basket([...basket(), props.product])}>Add the ${props.product}</button>
    <p role="status">${basket().length} in the basket, says Thane.</p>
  `,
);
