import { computed, effect, signal } from 'thane';
import { products } from '../services/Products.js';

const KEY = 'marl-basket';
const FREE_DELIVERY = 6000;
const DELIVERY = 450;

/** What an earlier visit left. Storage can be switched off, and what it holds can be anything */
const load = (): Record<string, number> => {
  try {
    return { ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return {};
  }
};

/** How many of each product are in the basket, by the product's id */
const quantities = signal(load());

export const lines = computed(() =>
  products
    .map((product) => ({ id: product.id, product, quantity: quantities()[product.id] ?? 0 }))
    .filter((line) => line.quantity > 0),
);
export const count = computed(() => lines().reduce((sum, line) => sum + line.quantity, 0));
export const subtotal = computed(() => lines().reduce((sum, line) => sum + line.quantity * line.product.price, 0));
export const delivery = computed(() => (subtotal() >= FREE_DELIVERY ? 0 : DELIVERY));
export const total = computed(() => subtotal() + delivery());

export const quantityOf = (id: string) => quantities()[id] ?? 0;
export const setQuantity = (id: string, quantity: number) => {
  quantities({ ...quantities(), [id]: Math.max(0, quantity) });
};
export const add = (id: string) => setQuantity(id, quantityOf(id) + 1);

effect(() => {
  const text = JSON.stringify(quantities());
  try {
    localStorage.setItem(KEY, text);
  } catch {
    // The basket lasts as long as the page
  }
});
