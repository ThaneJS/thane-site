import { computed, defineComponent, html, signal } from 'thane';

export const Tickets = defineComponent(() => {
  const tickets = signal(2);
  const total = computed(() => tickets() * 12);

  return html`
    <button @click=${tickets(tickets() + 1)}>${tickets()} tickets</button>
    <p>Total: £${total()}</p>
  `;
});
