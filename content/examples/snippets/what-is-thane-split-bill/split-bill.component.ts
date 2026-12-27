import { computed, defineComponent, html, signal } from 'thane';

export const SplitBill = defineComponent(() => {
  const bill = signal('64.50');
  const people = signal(3);
  const each = computed(() => Number(bill()) / people());

  return html`
    <label>Bill, £ <input type="number" min="0" step="0.01" bind:value=${bill} /></label>
    <button @click=${people(people() + 1)}>One more person</button>
    <p>${people()} people pay £${each().toFixed(2)} each.</p>
  `;
});
