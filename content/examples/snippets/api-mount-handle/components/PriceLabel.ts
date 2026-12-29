import { defineComponent, html } from 'thane';

const priceOf = (pence: number): string => {
  if (pence === 0) return 'Free';
  return pence < 100 ? `${pence}p` : `£${(pence / 100).toFixed(2)}`;
};

export const PriceLabel = defineComponent<{ pence: number }>(({ props }) => html`<span>${priceOf(props.pence)}</span>`);
