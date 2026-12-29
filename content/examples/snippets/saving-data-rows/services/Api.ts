export type Invoice = { id: string; customer: string };

export const invoices: Invoice[] = [
  { id: '2031', customer: 'Harbour Café' },
  { id: '2032', customer: 'Studio Nord' },
];

export const sendInvoice = async (id: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  if (id === '2032') throw new Error('Studio Nord has no email address.');
};
