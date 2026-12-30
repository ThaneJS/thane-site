import { defineComponent, definePage, html } from 'thane';
import { basket } from '../stores/Basket.js';

export const CheckoutPage = defineComponent(
  () => html`
    <h1>Checkout</h1>
    <p>${basket().join(', ')}</p>
  `,
);

export const OrderPage = definePage(
  '/orders/:id',
  ({ route }) => html`
    <h1>Order ${route.params.id}</h1>
    <p>One flat white, collected on Tuesday.</p>
  `,
);
