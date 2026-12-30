import { computed, defineComponent, html, signal } from 'thane';

export const InvoiceTotal = defineComponent(() => {
  const net = signal('120');
  const total = computed(() => Number(net()) + vat());
  const vat = computed(() => Number(net()) * 0.2);

  return html`
    <label for="net">Net amount in pounds</label>
    <input id="net" type="number" bind:value=${net} />
    <p>£${vat().toFixed(2)} VAT, <b>£${total().toFixed(2)}</b> to pay</p>
  `;
});
