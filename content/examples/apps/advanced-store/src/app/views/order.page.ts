import { css, definePage, html, repeat, when } from 'thane';
import { request } from '../backend/request.js';
import { DELIVERY_NAMES, subtotalOf, type Order } from '../models/basket.model.js';
import { formatPrice } from '../services/price.js';
import { PageHeading } from '../ui/page-heading.component.js';
import { Totals } from '../ui/totals.component.js';

export const OrderPage = definePage(
  '/orders/:number',
  async ({ params }, signal) => {
    const response = await request(`/orders/${encodeURIComponent(params.number)}`, { signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(await response.text());
    return (await response.json()) as Order;
  },
  ({ data }) => {
    const subtotal = subtotalOf(data.lines);
    const count = data.lines.reduce((sum, line) => sum + line.quantity, 0);

    return {
      template: html`
        ${PageHeading({ text: `Thank you, ${data.details.name}` })}
        <p>Your order is <b>${data.number}</b>. ${DELIVERY_NAMES[data.delivery]}.</p>
        ${when(data.message, (message) => html`<p>On the card: “${message}”</p>`)}
        <ul>
          ${repeat(
            data.lines,
            (line) => html`
              <li>
                <span>${line.quantity} × ${line.product.name}</span>
                <span>${formatPrice(line.quantity * line.product.price)}</span>
              </li>
            `,
            { key: 'id' },
          )}
        </ul>
        ${Totals({ count, subtotal, delivery: data.total - subtotal })}
        <p><a href="/">Back to the shop</a></p>
      `,
      styles: css`
        :host {
          display: grid;
          gap: 16px;
          max-width: 560px;
        }
        li {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid var(--line);
        }
      `,
    };
  },
);
