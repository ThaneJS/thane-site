import { css, defineComponent, html } from 'thane';

const PriceTag = defineComponent<{ euros: number }>(({ props }) => ({
  template: html`<span>€${props.euros}</span>`,
  styles: css`
    :host {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 99px;
      background: var(--price-back, var(--panel));
    }
  `,
}));

export const PriceList = defineComponent(() => ({
  template: html`
    <p>Day ticket ${PriceTag({ euros: 9 })}</p>
    <p class="best">Ten days ${PriceTag({ euros: 60 })}</p>
  `,
  styles: css`
    price-tag {
      font-weight: 700;
    }
    .best {
      --price-back: light-dark(#d9f2e6, #12402f);
    }
  `,
}));
