export type Invoice = { id: number; customer: string; total: number };

const customers = ['Naledi Khumalo', 'Harbour Teas', 'Station kiosk', 'Book club', 'Two potters'];

export const invoices: Invoice[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: 1000 + index,
  customer: customers[(index * 7) % customers.length]!,
  total: 40 + ((index * 131) % 1900),
}));
