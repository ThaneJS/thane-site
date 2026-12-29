import { signal } from 'thane';

export const basket = signal<string[]>([]);

// To the old code: it hears of each change, as it did before
basket.subscribe((products) => {
  document.dispatchEvent(new CustomEvent('basket:changed', { detail: { count: products.length } }));
});

// And from it, until the button that empties the basket has moved too
document.addEventListener('basket:emptied', () => basket([]));
