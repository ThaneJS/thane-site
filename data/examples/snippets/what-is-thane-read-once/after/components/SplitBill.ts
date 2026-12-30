import { computed, defineComponent, html, signal } from 'thane';

export const SplitBill = defineComponent(() => {
  const people = signal(3);
  const each = computed(() => 64.5 / people());

  return html`
    <button @click=${people(people() + 1)}>One more person</button>
    <p>${people()} people pay £${each().toFixed(2)} each.</p>
  `;
});
