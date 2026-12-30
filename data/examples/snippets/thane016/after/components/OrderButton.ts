import { defineComponent, html, signal } from 'thane';

export const OrderButton = defineComponent(() => {
  const sent = signal(false);

  return html` <button disabled=${sent()} @click=${sent(true)}>${sent() ? 'Order sent' : 'Send the order'}</button> `;
});
