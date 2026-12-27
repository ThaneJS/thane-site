import { action, batch, computed, signal } from 'thane';
import { href } from 'thane/router';
import { api, send } from '../backend/request.js';
import { withSale, type Product } from '../models/product.model.js';

export const MAX_PRICE = 75;
export const SORTS = {
  featured: 'Featured',
  name: 'Name',
  cheapest: 'Price, lowest first',
  dearest: 'Price, highest first',
};

/** The filters, each a signal. The products page keeps them in its address */
export const query = signal('');
export const category = signal('all');
export const sort = signal('featured');
/** In pounds, and text because a range field holds text */
export const maxPrice = signal(String(MAX_PRICE));
export const inStock = signal(false);
/** The switch for the 10,000 numbered pieces */
export const numbered = signal(false);

export interface Filters {
  q?: string | undefined;
  category?: string | undefined;
  sort?: string | undefined;
  max?: number | undefined;
  stock?: boolean | undefined;
  numbered?: boolean | undefined;
}

/** The filters as an address has them: one that is at its usual value is left out */
export const filters = computed(() => ({
  q: query().trim() || undefined,
  category: category() === 'all' ? undefined : category(),
  sort: sort() === 'featured' ? undefined : sort(),
  max: Number(maxPrice()) === MAX_PRICE ? undefined : Number(maxPrice()),
  stock: inStock(),
  numbered: numbered(),
}));
export const filtered = computed(() => {
  const { q, category, max, stock } = filters();
  return Boolean(q || category || max || stock);
});

/** Sets every filter, the ones that are not given to their usual value */
// Six writes are one change: without batch() the address and what follows the filters would run after each of them, on
// a mixture of the old filters and the new
// covers: Fine control: several writes as one change [batch]
export const applyFilters = (next: Filters): void =>
  batch(() => {
    query(next.q ?? '');
    category(next.category ?? 'all');
    sort(next.sort ?? 'featured');
    maxPrice(String(next.max ?? MAX_PRICE));
    inStock(next.stock ?? false);
    numbered(next.numbered ?? false);
  });

/**
 * The products that answer the filters. It loads when a page first shows it, and again when a filter changes. A run
 * that is overtaken by a newer one is aborted, so the answer to an older search never lands on a newer one.
 */
// covers: Loaded data: products load, and a newer request cancels an older one [computed]
export const products = computed(async (signal) =>
  api<Product[]>(`/products${href('/', filters()).slice(1)}`, { signal }),
);

/** Ten per cent off every tenth numbered piece, or the end of that */
// covers: Large lists: a change of 1,000 rows in 10,000 [action]
export const setSale = action(async (on: boolean) => {
  products.optimistic((shown) => withSale(shown, on), { key: 'sale' });
  await send('PUT', '/sale', { on });
});
