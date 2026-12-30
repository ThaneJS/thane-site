import { defineComponent, html, signal } from 'thane';

export const TipCalculator = defineComponent(() => {
  const bill = signal('42.50');

  return html`
    <label for="bill">Bill in pounds</label>
    <input id="bill" inputmode="decimal" bind:value=${bill} />
    <p>A tip of 10% is £${(Number(bill()) / 10).toFixed(2)}</p>
  `;
});
