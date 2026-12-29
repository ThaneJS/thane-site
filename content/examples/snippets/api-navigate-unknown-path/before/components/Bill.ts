import { defineComponent, html } from 'thane';
import { navigate } from 'thane/router';

export const Bill = defineComponent(
  () =>
    html`<h1>Table 7</h1><p>Two soups, one pie: £21.50</p><button @click=${() => navigate('/checkout')}>Pay</button>`,
);

export const Pay = defineComponent(() => html`<h1>Pay</h1><p>Hold your card to the reader.</p>`);
