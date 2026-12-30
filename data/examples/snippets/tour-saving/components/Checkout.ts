import { action, defineComponent, html, signal, when } from 'thane';
import { saveOrder } from '../services/Api.js';

export const Checkout = defineComponent(() => {
  const boxes = signal('4');
  const ordered = signal('');

  const order = action(async (wanted: string) => {
    ordered('');
    await saveOrder(Number(wanted));
    ordered(wanted);
  });

  return html`
    <form @submit.prevent=${order(boxes())}>
      <label>Boxes <input type="number" min="1" max="9" bind:value=${boxes} /></label>
      <button disabled=${order.pending()}>${order.pending() ? 'Sending' : 'Order'}</button>
    </form>
    ${when(ordered(), html`<p role="status">${ordered()} boxes are on their way.</p>`)}
    ${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
