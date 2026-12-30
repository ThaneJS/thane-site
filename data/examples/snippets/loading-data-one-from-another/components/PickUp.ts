import { computed, defineComponent, html, signal, when } from 'thane';
import { loadDepot, loadOrder } from '../services/Api.js';

export const PickUp = defineComponent(() => {
  const number = signal('A-201');
  const order = computed(async (signal) => loadOrder(number(), signal));
  const depot = computed(async (signal) => {
    const { depot: name } = await order.load();
    return loadDepot(name, signal);
  });

  return html`
    <label for="order">Order</label>
    <select id="order" bind:value=${number}>
      <option>A-201</option>
      <option>B-118</option>
    </select>
    ${when(depot, (d) => html`<p>Collect it in ${d.name} until ${d.until}. ${depot.loading() ? 'Checking.' : ''}</p>`, {
      loading: html`<p>Finding the depot</p>`,
      failed: html`<p role="alert">${depot.error()?.message}</p>`,
    })}
  `;
});
