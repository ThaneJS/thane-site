import { computed, defineComponent, html, signal } from 'thane';

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export const Invoice = defineComponent(() => {
  const hours = signal('12');
  const rate = signal('45');

  const net = computed(() => Number(hours()) * Number(rate()));
  const vat = computed(() => net() * 0.2);
  const total = computed(() => net() + vat());

  return html`
    <label>Hours <input type="number" min="0" bind:value=${hours} /></label>
    <label>Rate <input type="number" min="0" bind:value=${rate} /></label>
    <table>
      <tbody>
        <tr><th scope="row">Net</th><td>${pounds.format(net())}</td></tr>
        <tr><th scope="row">VAT, 20%</th><td>${pounds.format(vat())}</td></tr>
        <tr><th scope="row">Total</th><td>${pounds.format(total())}</td></tr>
      </tbody>
    </table>
  `;
});
