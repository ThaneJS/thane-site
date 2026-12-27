import { defineComponent, html, repeat } from 'thane';
import { TicketRow } from './ticket-row.component.js';
import { closeTicket, openTickets } from './tickets.store.js';

export const TicketList = defineComponent(
  () => html`
    <h3>${openTickets().length} open</h3>
    <ul>
      ${repeat(
        openTickets(),
        (ticket) => html`<li>${TicketRow({ ticket, onClose: () => closeTicket(ticket.id) })}</li>`,
        { key: 'id', empty: html`<li>Every ticket is closed</li>` },
      )}
    </ul>
  `,
);
