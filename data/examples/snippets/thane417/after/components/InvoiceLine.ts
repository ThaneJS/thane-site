import { computed, defineComponent, html, signal } from 'thane';

export const InvoiceLine = defineComponent(() => {
  const hours = signal(3);
  const total = computed(() => hours() * 45);

  return html`
    <p>Translation, ${hours()} hours at £45: <b>£${total().toFixed(2)}</b></p>
    <button @click=${hours(hours() + 1)}>Add an hour</button>
  `;
});
