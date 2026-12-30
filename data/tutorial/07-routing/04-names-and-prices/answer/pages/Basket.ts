import { defineComponent, html, repeat, when } from 'thane';
import { count, order, receipt, rows, total } from '../stores/Basket.js';
import { formatPrice } from '../services/FormatPrice.js';
import { LoadFailed } from '../components/LoadFailed.js';
import { Message } from '../components/Message.js';
import { teas } from '../stores/Teas.js';

export const BasketPage = defineComponent(
  () => html`
    <h1>Your basket</h1>
    ${when(receipt(), (number) => html`<p role="status">Thank you. Order ${number} is on its way.</p>`)}
    ${when(
      count() === 0,
      Message({ title: 'There is nothing in it yet', body: html`<p><a href="/">Choose a tea</a></p>` }),
      when(
        teas,
        html`
          <table>
            <thead>
              <tr>
                <th>Tea</th>
                <th>Packets</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              ${repeat(
                rows(),
                (row) => html`
                  <tr>
                    <td>${row.name}</td>
                    <td>${row.packets}</td>
                    <td>${formatPrice(row.price)}</td>
                  </tr>
                `,
                { key: 'id' },
              )}
            </tbody>
          </table>
          <p>In all: <strong>${formatPrice(total())}</strong></p>
          <button disabled=${order.pending()} @click=${order()}>Place the order</button>
          ${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
        `,
        { loading: html`<p>Fetching the teas…</p>`, failed: LoadFailed() },
      ),
    )}
  `,
);
