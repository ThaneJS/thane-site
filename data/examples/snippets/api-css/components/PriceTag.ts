import { css, defineComponent, html } from 'thane';

export const PriceTag = defineComponent(() => ({
  template: html`<p class="tag"><span class="name">Oolong, 100 g</span> <span class="price">€11.50</span></p>`,
  styles: css`
    .tag {
      display: inline-flex;
      gap: 16px;
      padding: 8px 14px;
      border: 1px solid var(--line);
      border-left: 4px solid var(--accent);
      border-radius: 6px;
    }
    .price {
      color: var(--accent-text);
      font-weight: 700;
    }
  `,
}));
