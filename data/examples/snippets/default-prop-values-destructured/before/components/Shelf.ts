import { defineComponent, html } from 'thane';

const StockBadge = defineComponent<{ left: number; unit?: string }>(
  ({ props: { left, unit = 'tins' } }) => html`<span>${left} ${unit}</span>`,
);

export const Shelf = defineComponent(() => html`Sencha: ${StockBadge({ left: 7 })}`);
