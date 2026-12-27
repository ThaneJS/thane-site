import { action, computed, type Action } from 'thane';
import { api, send } from '../backend/request.js';
import { BASKET_KEY } from '../backend/server.js';
import { subtotalOf, withQuantity, type BasketLine } from '../models/basket.model.js';
import type { Product } from '../models/product.model.js';
import { announce } from './announcer.store.js';
import { pieces } from './price.js';
import { onStored } from './storage.js';
import { notify } from './toasts.store.js';

/** What the server has. It is loaded once, and kept for every page */
export const basket = computed(async (signal) => api<BasketLine[]>('/basket', { signal }));

const NONE: BasketLine[] = [];
export const lines = computed(() => basket() ?? NONE);
export const count = computed(() => lines().reduce((sum, line) => sum + line.quantity, 0));
export const subtotal = computed(() => subtotalOf(lines()));
// 10,000 rows ask for theirs, so it is looked up and not searched for
const quantities = computed(() => new Map(lines().map((line) => [line.id, line.quantity])));
export const quantityOf = (id: string): number => quantities().get(id) ?? 0;

/**
 * Sets how many of a product are in the basket. The new number is on the page at once: optimistic() lays it over what
 * the server has. When the save fails it is taken away again, and the page is back at what is true. The key is the
 * product's, so of two quick clicks on one line the later one shows, whichever save ends first.
 */
// covers: Saving: updates that appear at once, and roll back when the save fails [action]
export const change: Action<[product: Product, quantity: number]> = action(async (product, quantity) => {
  const before = quantityOf(product.id);
  basket.optimistic((shown) => withQuantity(shown, product, quantity), { key: product.id });
  await send('PUT', `/basket/${product.id}`, { quantity });

  if (quantity === 0) notify({ text: `${product.name} removed`, undo: () => void change(product, before) });
  else if (before === 0) notify({ text: `${product.name} added. ${pieces(count())} in the basket` });
  else announce(`${product.name}: ${quantity}. ${pieces(count())} in the basket`);
});

export const emptyBasket = action(async () => {
  basket.optimistic(() => []);
  await send('DELETE', '/basket');
  announce('Your basket is empty');
});

// The mock server keeps the basket in the device's storage, so another tab that changes it is heard here
// covers: Persistence: the basket, in step across tabs [computed]
onStored(BASKET_KEY, () => basket.reload());
