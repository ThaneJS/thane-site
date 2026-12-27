import { css, defineComponent, html } from 'thane';
import { formatPrice, pieces } from '../services/price.js';

export const Totals = defineComponent<{ count: number; subtotal: number; delivery: number }>(({ props }) => ({
  template: html`
    <dl>
      <dt>${pieces(props.count)}</dt>
      <dd>${formatPrice(props.subtotal)}</dd>
      <dt>Delivery</dt>
      <dd>${props.delivery === 0 ? 'Free' : formatPrice(props.delivery)}</dd>
      <dt class="total">Total</dt>
      <dd class="total">${formatPrice(props.subtotal + props.delivery)}</dd>
    </dl>
  `,
  styles: css`
    dl {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
    }
    dd {
      text-align: right;
    }
    .total {
      font-size: 1.25rem;
      font-weight: 600;
    }
  `,
}));
