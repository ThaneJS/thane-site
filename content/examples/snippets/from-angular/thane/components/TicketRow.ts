import { defineComponent, html } from 'thane';
import type { Ticket } from '../stores/Tickets.js';

export const TicketRow = defineComponent<{ ticket: Ticket; onClose: () => void }>(
  ({ props }) => html`
    ${props.ticket.subject}
    <button class="quiet" aria-label="Close: ${props.ticket.subject}" @click=${props.onClose()}>Close</button>
  `,
);
