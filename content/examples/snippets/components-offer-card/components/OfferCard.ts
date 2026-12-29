import { css, defineComponent, html } from 'thane';

export const OfferCard = defineComponent<{ name: string; price: number }>(({ props }) => ({
  template: html`
    <h3>${props.name}</h3>
    <p class="price">£${props.price.toFixed(2)}</p>
  `,
  styles: css`
    :host {
      display: inline-block;
      margin-right: 12px;
      padding: 14px 18px;
      border: 1px solid var(--line);
      border-radius: 8px;
    }
    .price {
      color: var(--accent-text);
      font-size: 1.25rem;
    }
  `,
}));
