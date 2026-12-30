import { defineComponent, html } from 'thane';

const StockBadge = defineComponent<{ left: number; unit?: string }>(
  ({ props }) => html`<span>${props.left} ${props.unit ?? 'tins'}</span>`,
);

export const Shelf = defineComponent(() => html`Sencha: ${StockBadge({ left: 7 })}`);
