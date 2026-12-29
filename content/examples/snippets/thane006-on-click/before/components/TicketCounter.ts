import { defineComponent, html, signal } from 'thane';

export const TicketCounter = defineComponent(() => {
  const tickets = signal(1);
  const addTicket = () => tickets(tickets() + 1);

  return html`
    <p>${tickets()} × day return, £${(tickets() * 8.4).toFixed(2)}</p>
    <button onClick=${addTicket}>Add a ticket</button>
  `;
});
