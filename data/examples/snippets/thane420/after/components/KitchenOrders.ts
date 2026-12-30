import { computed, defineComponent, html, repeat, when } from 'thane';
import { loadOrders } from '../services/Api.js';

export const KitchenOrders = defineComponent(() => {
  const orders = computed(async () => loadOrders());

  return html`
    ${when(
      orders,
      (list) => html`
        <ul>
          ${repeat(list, (order) => html`<li>Table ${order.table}: ${order.dish}</li>`, { key: 'id' })}
        </ul>
      `,
      {
        loading: html`<p>Asking the kitchen…</p>`,
        failed: html`<p role="alert"
          >${orders.error()?.message} <button @click=${orders.reload()}>Ask again</button></p
        >`,
      },
    )}
  `;
});
