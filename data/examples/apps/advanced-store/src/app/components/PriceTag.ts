import { css, defineComponent, html, when } from 'thane';
import { formatPrice } from '../services/Price.js';

/**
 * A price, and the one before the sale. It is styled in three ways, which is how many there are:
 *
 * 1. by itself: the rules below, and `class:sale` for a state of its own;
 * 2. by a CSS variable that whoever holds it may set: the product's page sets `--price-size`;
 * 3. by the parent's stylesheet, which names its element: the basket has a rule for `price-tag`.
 */
// covers: Theming: one component styled three ways [css]
export const PriceTag = defineComponent<{ pence: number; was?: number | undefined }>(({ props }) => ({
  template: html`
    <span class:sale=${props.was !== undefined}>${formatPrice(props.pence)}</span>
    ${when(props.was, (was) => html`<s><span class="unseen">It was </span>${formatPrice(was)}</s>`)}
  `,
  styles: css`
    :host {
      display: inline-flex;
      gap: 8px;
      align-items: baseline;
      font-size: var(--price-size, 1rem);
    }
    .sale {
      color: var(--bad);
      font-weight: 600;
    }
    s {
      color: var(--quiet);
      font-size: 0.85em;
    }
  `,
}));
