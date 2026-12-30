import { action, computed, defineComponent, effect, html, onCleanup, repeat, signal, when } from 'thane';
import { report, reportUncaught, sent } from '../services/Report.js';

export const Orders = defineComponent(() => {
  onCleanup(reportUncaught());

  const customer = signal('Ada');
  const orders = computed(async () => {
    if (customer() === 'Grace') throw new Error('The orders could not be loaded: 500');
    return 2;
  });
  const cancel = action(async () => {
    throw new Error('The order has been sent already');
  });
  // These two are shown on the page, so nothing else would report them
  effect(() => orders.error() && report(orders.error(), 'orders'));
  effect(() => cancel.error() && report(cancel.error(), 'cancel'));

  const print = () => {
    throw new Error('No printer');
  };

  return html`
    ${when(orders, (count) => html`<p>${customer()} has ${count} orders.</p>`, {
      failed: html`<p role="alert">${orders.error()?.message}</p>`,
    })}
    <p><button @click=${print}>Print</button> <button @click=${cancel()}>Cancel an order</button></p>
    <p><button class="quiet" @click=${customer('Grace')}>Show Grace's orders</button></p>
    ${when(cancel.error(), (error) => html`<p role="alert">${error.message}</p>`)}
    <h2>Reports sent</h2>
    <ul>
      ${repeat(sent(), (entry) => html`<li>${entry}</li>`, { key: (entry) => entry, empty: html`<li>None</li>` })}
    </ul>
  `;
});
