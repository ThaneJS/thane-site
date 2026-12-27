import { css, defineComponent, html } from 'thane';

export const PriceTag = defineComponent<{ pence: number }>(({ props }) => html`£${(props.pence / 100).toFixed(2)}`);

export const TeaShelf = defineComponent(() => ({
  template: html`
    <p>Assam, 100 g ${PriceTag({ pence: 450 })}</p>
    <p>Sencha, 50 g ${PriceTag({ pence: 620 })}</p>
  `,
  styles: css`
    .price-tag {
      padding: 2px 8px;
      border-radius: 4px;
      background: var(--accent);
      color: #fff;
    }
  `,
}));
