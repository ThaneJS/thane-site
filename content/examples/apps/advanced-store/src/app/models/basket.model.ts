import type { Product } from './product.model.js';

export interface BasketLine {
  id: string;
  quantity: number;
  product: Product;
}

export interface Details {
  name: string;
  email: string;
  address: string;
  postcode: string;
}

export type Delivery = 'standard' | 'express' | 'collect';

export interface Order {
  number: string;
  details: Details;
  delivery: Delivery;
  message: string;
  lines: BasketLine[];
  total: number;
}

export const FREE_DELIVERY = 6000;
export const DELIVERY_NAMES: Record<Delivery, string> = {
  standard: 'Standard, 3 to 5 days',
  express: 'Express, tomorrow',
  collect: 'Collect from the studio',
};

export const subtotalOf = (lines: BasketLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0);

export const deliveryPrice = (delivery: Delivery, subtotal: number) => {
  if (delivery === 'collect') return 0;
  if (delivery === 'express') return 950;
  return subtotal >= FREE_DELIVERY ? 0 : 450;
};

/** The lines with another quantity of one product: a new line at the end, or none when the quantity is 0 */
export const withQuantity = (lines: BasketLine[], product: Product, quantity: number): BasketLine[] => {
  if (quantity <= 0) return lines.filter((line) => line.id !== product.id);
  if (!lines.some((line) => line.id === product.id)) return [...lines, { id: product.id, quantity, product }];
  return lines.map((line) => (line.id === product.id ? { ...line, quantity } : line));
};
