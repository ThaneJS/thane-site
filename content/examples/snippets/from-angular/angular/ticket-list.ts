import { Component, inject } from '@angular/core';
import { TicketRow } from './ticket-row';
import { Tickets } from './tickets';

@Component({
  selector: 'app-ticket-list',
  imports: [TicketRow],
  template: `
    <h3>{{ tickets.open().length }} open</h3>
    <ul>
      @for (ticket of tickets.open(); track ticket.id) {
        <li><app-ticket-row [ticket]="ticket" (closed)="tickets.close(ticket.id)" /></li>
      } @empty {
        <li>Every ticket is closed</li>
      }
    </ul>
  `,
})
export class TicketList {
  protected readonly tickets = inject(Tickets);
}
