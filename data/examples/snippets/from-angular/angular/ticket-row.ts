import { Component, input, output } from '@angular/core';
import type { Ticket } from './tickets';

@Component({
  selector: 'app-ticket-row',
  template: `
    {{ ticket().subject }}
    <button class="quiet" [attr.aria-label]="'Close: ' + ticket().subject" (click)="closed.emit()">Close</button>
  `,
})
export class TicketRow {
  readonly ticket = input.required<Ticket>();
  readonly closed = output<void>();
}
