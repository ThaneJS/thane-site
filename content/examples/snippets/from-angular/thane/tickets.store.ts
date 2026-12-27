import { computed, signal } from 'thane';

export type Ticket = { id: number; subject: string; closed: boolean };

const tickets = signal<Ticket[]>([
  { id: 1, subject: 'Lift is out of order', closed: false },
  { id: 2, subject: 'Badge does not open the gate', closed: false },
]);

export const openTickets = computed(() => tickets().filter((ticket) => !ticket.closed));

export const closeTicket = (id: number) =>
  tickets(tickets().map((ticket) => (ticket.id === id ? { ...ticket, closed: true } : ticket)));
