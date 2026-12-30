import { defineComponent, html, signal, when } from 'thane';
import { flags } from '../stores/Flags.js';

const GiftWrap = defineComponent(() => {
  const wrapped = signal(false);
  return html`<label
    ><input type="checkbox" bind:checked=${wrapped} /> Wrap it as a gift${wrapped() ? ', with a card' : ''}</label
  >`;
});

export const Basket = defineComponent(
  () => html`
    <h2>Basket</h2>
    ${when(flags().giftWrap, GiftWrap())}
    ${when(
      flags().newTotals,
      html`<p>£9.00 for the tea, £2.50 for the post, <b>£11.50</b> in all</p>`,
      html`<p>Total £11.50</p>`,
    )}
  `,
);
