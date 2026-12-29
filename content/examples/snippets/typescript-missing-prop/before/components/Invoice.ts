import { defineComponent, html } from 'thane';

const Total = defineComponent<{ cents: number; currency: 'EUR' | 'GBP' }>(
  ({ props }) => html`<strong>${(props.cents / 100).toFixed(2)} ${props.currency}</strong>`,
);

export const Invoice = defineComponent(() => html`<p>To pay: ${Total({ cents: 12950, currency: 'euro' })}</p>`);
