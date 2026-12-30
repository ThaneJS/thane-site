import { css, defineComponent, html, repeat, when } from 'thane';
import { count, order, receipt, rows, setPackets, total } from '../stores/Basket.js';
import { formatPrice } from '../services/FormatPrice.js';
import { LoadFailed } from '../components/LoadFailed.js';
import { Message } from '../components/Message.js';
import { teas } from '../stores/Teas.js';

export const BasketPage = defineComponent(() => ({
  template: html`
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
                <td></td>
              </tr>
            </thead>
            <tbody>
              ${repeat(
                rows(),
                (row) => html`
                  <tr>
                    <td>${row.name}</td>
                    <td>
                      <button
                        class="quiet"
                        aria-label="One ${row.name} fewer"
                        @click=${setPackets(row.id, row.packets - 1)}
                      >
                        −
                      </button>
                      ${row.packets}
                      <button
                        class="quiet"
                        aria-label="One ${row.name} more"
                        @click=${setPackets(row.id, row.packets + 1)}
                      >
                        +
                      </button>
                    </td>
                    <td>${formatPrice(row.price)}</td>
                    <td><button class="quiet" @click=${setPackets(row.id, 0)}>Remove</button></td>
                  </tr>
                `,
                { key: 'id' },
              )}
            </tbody>
          </table>
          <p class="total">In all: <strong>${formatPrice(total())}</strong></p>
          <button disabled=${order.pending()} @click=${order()}>Place the order</button>
          ${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
        `,
        { loading: html`<p>Fetching the teas…</p>`, failed: LoadFailed() },
      ),
    )}
  `,
  styles: css`
    table {
      width: 100%;
    }
    th,
    td {
      border-bottom: 1px solid light-dark(#cfdcd4, #2d4739);
    }
    .total strong {
      color: light-dark(#1f6b45, #7ed4a6);
      font-size: 1.3rem;
    }
  `,
}));
