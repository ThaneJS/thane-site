import { computed, Service, signal } from '@angular/core';

export interface Ticket {
  id: number;
  subject: string;
  closed: boolean;
}

@Service()
export class Tickets {
  private readonly tickets = signal<Ticket[]>([
    { id: 1, subject: 'Lift is out of order', closed: false },
    { id: 2, subject: 'Badge does not open the gate', closed: false },
  ]);

  readonly open = computed(() => this.tickets().filter((ticket) => !ticket.closed));

  close(id: number): void {
    this.tickets.update((all) => all.map((ticket) => (ticket.id === id ? { ...ticket, closed: true } : ticket)));
  }
}
