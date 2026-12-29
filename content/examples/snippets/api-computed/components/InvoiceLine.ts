import { computed, defineComponent, html, signal } from 'thane';

export const InvoiceLine = defineComponent(() => {
  const hours = signal(6);
  const net = computed(() => hours() * 85);
  const total = computed(() => net() * 1.2);

  return html`
    <label for="hours">Hours worked: ${hours()}</label>
    <input
      id="hours"
      type="range"
      min="1"
      max="12"
      value=${hours()}
      @input=${(e) => hours(e.currentTarget.valueAsNumber)}
    />
    <p>${hours()} hours at €85 is €${net().toFixed(2)}</p>
    <p><strong>€${total().toFixed(2)}</strong> with VAT</p>
  `;
});
